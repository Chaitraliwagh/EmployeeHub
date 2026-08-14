import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiUsers, FiBriefcase, FiClock, FiDollarSign, FiDownload } from 'react-icons/fi';
import { listEmployees } from '../services/EmployeeService';
import { DEPARTMENTS } from '../constants/employeeOptions';
import { formatCurrency, formatDate } from '../utils/format';
import { exportToCsv } from '../utils/csvExport';
import { buildDepartmentDistribution } from '../utils/dashboardStats';
import { getDemoAttendanceForEmployee } from '../data/hrDemoData';
import EmptyState from '../components/common/EmptyState';
import '../pages/DashboardComponent.css';
import './ReportsComponent.css';

const REPORT_TYPES = [
  { key: 'employee', label: 'Employee Report', icon: FiUsers, desc: 'Full employee directory with contact and job details.' },
  { key: 'department', label: 'Department Report', icon: FiBriefcase, desc: 'Headcount and active employees per department.' },
  { key: 'attendance', label: 'Attendance Report', icon: FiClock, desc: "Today's attendance snapshot. Demo data." },
  { key: 'salary', label: 'Salary Report', icon: FiDollarSign, desc: 'Compensation by employee and department.' },
];

const ReportsComponent = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState('employee');
  const [department, setDepartment] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    listEmployees()
      .then((res) => setEmployees(res.data ?? []))
      .catch((error) => {
        console.error('Error loading reports page', error);
        toast.error('Could not load employee data for reports.');
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (department && e.department !== department) return false;
      if (fromDate && (!e.joiningDate || new Date(e.joiningDate) < new Date(fromDate))) return false;
      if (toDate && (!e.joiningDate || new Date(e.joiningDate) > new Date(toDate))) return false;
      return true;
    });
  }, [employees, department, fromDate, toDate]);

  const departmentRows = useMemo(() => buildDepartmentDistribution(filteredEmployees), [filteredEmployees]);

  const attendanceRows = useMemo(
    () => filteredEmployees.map((e) => ({ ...e, attendance: getDemoAttendanceForEmployee(e) })),
    [filteredEmployees]
  );

  const totalSalary = filteredEmployees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0);

  const handleExport = () => {
    const dateSuffix = new Date().toISOString().slice(0, 10);
    if (activeReport === 'employee') {
      if (filteredEmployees.length === 0) return toast.info('No employees match this filter.');
      exportToCsv(`employee-report-${dateSuffix}.csv`, filteredEmployees, [
        { label: 'ID', value: (e) => e.id },
        { label: 'First Name', value: (e) => e.firstName },
        { label: 'Last Name', value: (e) => e.lastName },
        { label: 'Email', value: (e) => e.email },
        { label: 'Department', value: (e) => e.department },
        { label: 'Designation', value: (e) => e.designation },
        { label: 'Joining Date', value: (e) => e.joiningDate },
        { label: 'Status', value: (e) => e.status || 'ACTIVE' },
      ]);
    } else if (activeReport === 'department') {
      if (departmentRows.length === 0) return toast.info('No department data to export.');
      exportToCsv(`department-report-${dateSuffix}.csv`, departmentRows, [
        { label: 'Department', value: (r) => r.label },
        { label: 'Employees', value: (r) => r.value },
      ]);
    } else if (activeReport === 'attendance') {
      if (attendanceRows.length === 0) return toast.info('No employees match this filter.');
      exportToCsv(`attendance-report-${dateSuffix}.csv`, attendanceRows, [
        { label: 'Employee', value: (e) => `${e.firstName} ${e.lastName}` },
        { label: 'Department', value: (e) => e.department },
        { label: 'Status', value: (e) => e.attendance.status },
        { label: 'Check-in', value: (e) => e.attendance.checkIn },
      ]);
    } else if (activeReport === 'salary') {
      if (filteredEmployees.length === 0) return toast.info('No employees match this filter.');
      exportToCsv(`salary-report-${dateSuffix}.csv`, filteredEmployees, [
        { label: 'Employee', value: (e) => `${e.firstName} ${e.lastName}` },
        { label: 'Department', value: (e) => e.department },
        { label: 'Designation', value: (e) => e.designation },
        { label: 'Salary', value: (e) => e.salary ?? '' },
      ]);
    }
    toast.success('Report exported to CSV.');
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Insights</p>
          <h2>Reports</h2>
          <p className="text-soft">Generate and export reports from your live employee data.</p>
        </div>
      </div>

      <div className="ems-report-type-grid">
        {REPORT_TYPES.map(({ key, label, icon: Icon, desc }) => (
          <button
            key={key}
            className={`ems-card ems-report-type-card ${activeReport === key ? 'active' : ''}`}
            onClick={() => setActiveReport(key)}
          >
            <div className="ems-report-type-icon"><Icon size={18} /></div>
            <strong>{label}</strong>
            <span className="text-faint">{desc}</span>
          </button>
        ))}
      </div>

      <div className="ems-card ems-toolbar">
        <div className="ems-field" style={{ margin: 0 }}>
          <label className="ems-label" style={{ fontSize: '0.72rem' }} htmlFor="report-from-date">From</label>
          <input id="report-from-date" type="date" className="ems-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        </div>
        <div className="ems-field" style={{ margin: 0 }}>
          <label className="ems-label" style={{ fontSize: '0.72rem' }} htmlFor="report-to-date">To</label>
          <input id="report-to-date" type="date" className="ems-input" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        </div>
        <div className="ems-field" style={{ margin: 0, flex: 1, minWidth: 160 }}>
          <label className="ems-label" style={{ fontSize: '0.72rem' }} htmlFor="report-department">Department</label>
          <select id="report-department" className="ems-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button className="ems-btn ems-btn-primary" style={{ alignSelf: 'flex-end' }} onClick={handleExport}>
          <FiDownload /> Export CSV
        </button>
      </div>

      {loading && (
        <div className="ems-loading-block">
          <span className="ems-spinner ems-spinner-lg" />
          Loading report data…
        </div>
      )}

      {!loading && activeReport === 'employee' && (
        <div className="ems-card ems-table-card">
          <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}><h3>Employee Report</h3><span className="text-faint">{filteredEmployees.length} matching</span></div>
          {filteredEmployees.length === 0 ? <EmptyState variant="search" /> : (
            <div className="ems-table-scroll">
              <table className="ems-table">
                <thead><tr><th>Employee</th><th>Department</th><th>Designation</th><th>Joined</th><th>Status</th></tr></thead>
                <tbody>
                  {filteredEmployees.map((e) => (
                    <tr key={e.id}>
                      <td>{e.firstName} {e.lastName}</td>
                      <td>{e.department || '—'}</td>
                      <td>{e.designation || '—'}</td>
                      <td className="text-mono" style={{ fontSize: '0.82rem' }}>{formatDate(e.joiningDate)}</td>
                      <td>{e.status || 'ACTIVE'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!loading && activeReport === 'department' && (
        <div className="ems-card ems-table-card">
          <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}><h3>Department Report</h3></div>
          {departmentRows.length === 0 ? <EmptyState variant="no-data" /> : (
            <div className="ems-table-scroll">
              <table className="ems-table">
                <thead><tr><th>Department</th><th>Employees</th></tr></thead>
                <tbody>
                  {departmentRows.map((r) => (
                    <tr key={r.label}><td>{r.label}</td><td>{r.value}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!loading && activeReport === 'attendance' && (
        <div className="ems-card ems-table-card">
          <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}>
            <h3>Attendance Report</h3>
            <span className="ems-demo-tag">Demo data</span>
          </div>
          {attendanceRows.length === 0 ? <EmptyState variant="search" /> : (
            <div className="ems-table-scroll">
              <table className="ems-table">
                <thead><tr><th>Employee</th><th>Department</th><th>Status</th><th>Check-in</th></tr></thead>
                <tbody>
                  {attendanceRows.map((e) => (
                    <tr key={e.id}>
                      <td>{e.firstName} {e.lastName}</td>
                      <td>{e.department || '—'}</td>
                      <td>{e.attendance.status}</td>
                      <td className="text-mono" style={{ fontSize: '0.82rem' }}>{e.attendance.checkIn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!loading && activeReport === 'salary' && (
        <div className="ems-card ems-table-card">
          <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}>
            <h3>Salary Report</h3>
            <span className="text-faint">Total: {formatCurrency(totalSalary)}</span>
          </div>
          {filteredEmployees.length === 0 ? <EmptyState variant="search" /> : (
            <div className="ems-table-scroll">
              <table className="ems-table">
                <thead><tr><th>Employee</th><th>Department</th><th>Designation</th><th>Salary</th></tr></thead>
                <tbody>
                  {filteredEmployees.map((e) => (
                    <tr key={e.id}>
                      <td>{e.firstName} {e.lastName}</td>
                      <td>{e.department || '—'}</td>
                      <td>{e.designation || '—'}</td>
                      <td>{e.salary ? formatCurrency(e.salary) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsComponent;
