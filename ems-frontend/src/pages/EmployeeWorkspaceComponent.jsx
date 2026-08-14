import { useEffect, useMemo, useState } from 'react';
import { FiCalendar, FiClock, FiHash, FiSend, FiUser, FiTrendingUp, FiBriefcase, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { getMyEmployee } from '../services/EmployeeService';
import { createLeaveRequest, listMyLeaveRequests } from '../services/LeaveService';
import { getMyAttendanceSummary } from '../services/AttendanceService';
import { listPerformance } from '../services/PerformanceService';
import { getMyCompany } from '../services/CompanyService';
import Avatar from '../components/common/Avatar';
import './EmployeeWorkspaceComponent.css';

// A stated, documented HR policy — not fake data. Change this constant if
// your company's real annual leave allowance differs.
const ANNUAL_LEAVE_ALLOWANCE_DAYS = 24;

const PROFILE_FIELDS = ['phoneNumber', 'address', 'dateOfBirth', 'managerName', 'profileImageUrl', 'gender'];

function computeProfileCompletion(employee) {
  if (!employee) return 0;
  const filled = PROFILE_FIELDS.filter((f) => employee[f]).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}

const EmployeeWorkspaceComponent = () => {
  const { auth } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [form, setForm] = useState({ leaveType: 'Annual', startDate: '', endDate: '', reason: '' });
  const [sending, setSending] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [myPerformance, setMyPerformance] = useState(null);
  const [company, setCompany] = useState(null);

  useEffect(() => {
    if (!auth?.employeeId) return;
    getMyEmployee().then((res) => setEmployee(res.data)).catch(() => toast.error('Your employee profile could not be loaded.'));
    getMyAttendanceSummary().then(setAttendanceSummary).catch(() => {/* non-critical, leave as null */});
    listPerformance()
      .then((all) => setMyPerformance(all.find((p) => p.employeeId === auth.employeeId) ?? null))
      .catch(() => {/* non-critical */});
    getMyCompany().then((res) => setCompany(res.data ?? null)).catch(() => {/* company info is optional */});
  }, [auth?.employeeId]);

  const loadLeaveRequests = () => {
    listMyLeaveRequests().then(setLeaveRequests).catch(() => toast.error('Your leave history could not be loaded.'));
  };

  useEffect(() => {
    if (auth?.employeeId) loadLeaveRequests();
  }, [auth?.employeeId]);

  const leaveStats = useMemo(() => {
    const thisYear = new Date().getFullYear();
    const approvedDaysThisYear = leaveRequests
      .filter((r) => r.status === 'APPROVED' && new Date(r.startDate).getFullYear() === thisYear)
      .reduce((sum, r) => sum + (r.days || 0), 0);
    const pending = leaveRequests.filter((r) => r.status === 'PENDING').length;
    return {
      remaining: Math.max(ANNUAL_LEAVE_ALLOWANCE_DAYS - approvedDaysThisYear, 0),
      used: approvedDaysThisYear,
      pending,
    };
  }, [leaveRequests]);

  const profileCompletion = useMemo(() => computeProfileCompletion(employee), [employee]);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const requestLeave = (event) => {
    event.preventDefault();
    if (!employee) return;
    setSending(true);
    createLeaveRequest({ ...form, employeeName: `${employee.firstName} ${employee.lastName}` })
      .then(() => { toast.success('Leave request sent to HR.'); setForm({ leaveType: 'Annual', startDate: '', endDate: '', reason: '' }); loadLeaveRequests(); })
      .catch((err) => toast.error(err.friendlyMessage || 'Could not submit your leave request.'))
      .finally(() => setSending(false));
  };

  if (!auth?.employeeId) return <div className="ems-page"><div className="ems-card ems-workspace-empty"><FiUser size={24} /><h2>Profile link needed</h2><p>Your account is not connected to an employee record. Please ask HR to link it.</p></div></div>;

  const name = employee ? `${employee.firstName} ${employee.lastName}` : auth.username;
  return <div className="ems-page">
    <div className="ems-page-header"><div><p className="ems-page-eyebrow">Employee workspace</p><h2>Good to see you, {employee?.firstName || auth.username}</h2><p className="text-soft">Your personal profile, attendance, and time-off — all in one place.</p></div><span className="ems-employee-role">Employee</span></div>

    <div className="ems-workspace-grid">
      <section className="ems-card ems-profile-summary">
        <Avatar firstName={employee?.firstName || ''} lastName={employee?.lastName || ''} size="lg" imageUrl={employee?.profileImageUrl} />
        <div>
          <h3>{name}</h3>
          <p>{employee?.designation || 'Employee'} · {employee?.department || 'Department not set'}</p>
          <span><FiHash /> {employee?.employeeCode || `ID #${auth.employeeId}`}</span>
        </div>
      </section>
      <section className="ems-card ems-workspace-tip">
        <FiClock />
        <div>
          <strong>Keep your details current</strong>
          <p>Contact HR if your department, manager, or other profile information changes.</p>
        </div>
      </section>
    </div>

    <div className="ems-stat-grid">
      <div className="ems-card ems-stat-card">
        <div className="ems-stat-icon ems-stat-icon-success"><FiCheckCircle size={20} /></div>
        <div><div className="ems-stat-value">{attendanceSummary?.todayStatus ?? 'Not marked'}</div><div className="ems-stat-label">Today's attendance</div></div>
      </div>
      <div className="ems-card ems-stat-card">
        <div className="ems-stat-icon ems-stat-icon-brand"><FiClock size={20} /></div>
        <div><div className="ems-stat-value">{attendanceSummary ? `${attendanceSummary.monthlyPercentage}%` : '—'}</div><div className="ems-stat-label">This month's attendance</div></div>
      </div>
      <div className="ems-card ems-stat-card">
        <div className="ems-stat-icon ems-stat-icon-accent"><FiCalendar size={20} /></div>
        <div><div className="ems-stat-value">{leaveStats.remaining} days</div><div className="ems-stat-label">Leave balance left</div></div>
      </div>
      <div className="ems-card ems-stat-card">
        <div className="ems-stat-icon ems-stat-icon-info"><FiSend size={20} /></div>
        <div><div className="ems-stat-value">{leaveStats.pending}</div><div className="ems-stat-label">Pending requests</div></div>
      </div>
      {myPerformance && (
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-brand"><FiTrendingUp size={20} /></div>
          <div><div className="ems-stat-value">{myPerformance.score}%</div><div className="ems-stat-label">Performance score</div></div>
        </div>
      )}
    </div>

    <div className="ems-workspace-grid">
      <section className="ems-card" style={{ padding: 20 }}>
        <div className="ems-card-header" style={{ marginBottom: 8 }}><h3>Profile completion</h3></div>
        <div className="ems-attendance-rate-bar"><div className="ems-attendance-rate-fill" style={{ width: `${profileCompletion}%` }} /></div>
        <p className="text-faint" style={{ marginTop: 8, fontSize: '0.82rem' }}>
          {profileCompletion}% complete
          {profileCompletion < 100 && ' — ask HR to fill in any missing details on your profile.'}
        </p>
      </section>
      {company && (
        <section className="ems-card" style={{ padding: 20 }}>
          <div className="ems-card-header" style={{ marginBottom: 8 }}><h3><FiBriefcase style={{ marginRight: 6 }} />{company.name}</h3></div>
          <p className="text-faint" style={{ fontSize: '0.85rem' }}>Company code: <span className="text-mono">{company.code}</span></p>
          {company.website && <a href={company.website} target="_blank" rel="noreferrer" className="text-faint" style={{ fontSize: '0.85rem' }}>{company.website}</a>}
        </section>
      )}
    </div>

    <section className="ems-card ems-leave-request-card"><div className="ems-card-header"><div><p className="ems-page-eyebrow">Time off</p><h3>Request leave</h3></div><FiCalendar size={22} /></div>
      <form className="ems-workspace-form" onSubmit={requestLeave}>
        <label className="ems-label">Leave type<select className="ems-select" value={form.leaveType} onChange={update('leaveType')}><option>Annual</option><option>Sick</option><option>Personal</option></select></label>
        <label className="ems-label">Start date<input className="ems-input" type="date" value={form.startDate} onChange={update('startDate')} required /></label>
        <label className="ems-label">End date<input className="ems-input" type="date" min={form.startDate || undefined} value={form.endDate} onChange={update('endDate')} required /></label>
        <label className="ems-label ems-workspace-reason">Reason<textarea className="ems-input" rows="3" value={form.reason} onChange={update('reason')} required /></label>
        <button className="ems-btn ems-btn-primary" disabled={sending}><FiSend /> {sending ? 'Sending…' : 'Send request'}</button>
      </form>
    </section>
    <section className="ems-card ems-leave-history-card">
      <div className="ems-card-header"><div><p className="ems-page-eyebrow">Your requests</p><h3>Leave history</h3></div></div>
      {leaveRequests.length === 0 ? <p className="text-soft">You have not submitted any leave requests yet.</p> : <div className="ems-leave-history-list">{leaveRequests.map((request) => <div className="ems-leave-history-row" key={request.id}><div><strong>{request.leaveType} leave</strong><span>{request.startDate} to {request.endDate} · {request.days} day{request.days === 1 ? '' : 's'}</span></div><span className={`ems-leave-status ems-leave-status-${request.status?.toLowerCase()}`}>{request.status}</span></div>)}</div>}
    </section>
  </div>;
};

export default EmployeeWorkspaceComponent;