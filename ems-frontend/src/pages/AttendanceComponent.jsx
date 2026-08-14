import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Bar, Line } from 'react-chartjs-2';
import { FiUserCheck, FiUserX, FiClock, FiCalendar } from 'react-icons/fi';
import { listEmployees } from '../services/EmployeeService';
import { getTodayAttendance, markAttendance, getWeeklySummary, getMonthlyTrend } from '../services/AttendanceService';
import Avatar from '../components/common/Avatar';
import '../components/dashboard/chartSetup';
import { useChartColors } from '../hooks/useChartColors';
import '../pages/DashboardComponent.css';
import './AttendanceComponent.css';

const STATUS_TONE = { Present: 'success', Late: 'warning', Absent: 'danger', 'On Leave': 'info' };
const STATUS_OPTIONS = ['Present', 'Late', 'Absent', 'On Leave'];

// Local calendar date as YYYY-MM-DD — deliberately NOT using
// toISOString() here, since that converts to UTC first and can
// land on the wrong day depending on the user's timezone.
function getTodayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatNowAsCheckIn() {
  return new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

const AttendanceComponent = () => {
  const c = useChartColors();
  const [employees, setEmployees] = useState([]);
  const [attendanceByEmployee, setAttendanceByEmployee] = useState({});
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingEmployeeId, setSavingEmployeeId] = useState(null);

  const todayIso = useMemo(() => getTodayIso(), []);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([listEmployees(), getTodayAttendance(), getWeeklySummary(), getMonthlyTrend(6)])
      .then(([empRes, todayAttendance, weeklySummary, monthlyTrend]) => {
        setEmployees(empRes.data ?? []);
        const map = {};
        todayAttendance.forEach((r) => { map[r.employeeId] = r; });
        setAttendanceByEmployee(map);
        setWeekly(weeklySummary);
        setMonthly(monthlyTrend);
      })
      .catch((error) => {
        console.error('Error loading attendance page', error);
        toast.error('Could not load attendance data.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const rows = useMemo(
    () => employees.map((e) => ({
      ...e,
      attendance: attendanceByEmployee[e.id] ?? { status: 'Absent', checkIn: '—' },
    })),
    [employees, attendanceByEmployee]
  );

  const counts = useMemo(() => {
    const tally = { Present: 0, Absent: 0, Late: 0, 'On Leave': 0 };
    rows.forEach((r) => { tally[r.attendance.status] = (tally[r.attendance.status] ?? 0) + 1; });
    return tally;
  }, [rows]);

  const total = rows.length || 1;
  const attendancePct = Math.round(((counts.Present + counts.Late) / total) * 100);

  const handleStatusChange = (employeeId, newStatus) => {
    if (savingEmployeeId) return; // block overlapping submissions
    setSavingEmployeeId(employeeId);

    const checkIn = newStatus === 'Present' || newStatus === 'Late' ? formatNowAsCheckIn() : '—';

    markAttendance({
      employeeId,
      attendanceDate: todayIso,
      status: newStatus,
      checkIn,
    })
      .then((saved) => {
        setAttendanceByEmployee((prev) => ({ ...prev, [employeeId]: saved }));
        toast.success('Attendance updated.');
      })
      .catch((error) => {
        console.error('Error marking attendance', error);
        toast.error(error.friendlyMessage || 'Could not update attendance.');
      })
      .finally(() => setSavingEmployeeId(null));
  };

  const weeklyData = {
    labels: weekly.map((d) => d.day),
    datasets: [
      { label: 'Present', data: weekly.map((d) => d.present), backgroundColor: c.success, borderRadius: 5 },
      { label: 'Late', data: weekly.map((d) => d.late), backgroundColor: c.accent, borderRadius: 5 },
      { label: 'Absent', data: weekly.map((d) => d.absent), backgroundColor: c.danger, borderRadius: 5 },
    ],
  };
  const weeklyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: c.text, boxWidth: 8, font: { size: 11 } } } },
    scales: {
      x: { grid: { display: false }, ticks: { color: c.text, font: { size: 11 } }, stacked: true },
      y: { grid: { color: c.grid }, ticks: { color: c.text, font: { size: 11 } }, stacked: true },
    },
  };

  const monthlyData = {
    labels: monthly.map((m) => m.label),
    datasets: [{
      label: 'Attendance %',
      data: monthly.map((m) => m.percentage),
      borderColor: c.brand,
      backgroundColor: `${c.brand}22`,
      fill: true,
      tension: 0.35,
      pointRadius: 3,
    }],
  };
  const monthlyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: c.text, font: { size: 11 } } },
      y: { min: 0, max: 100, grid: { color: c.grid }, ticks: { color: c.text, font: { size: 11 } } },
    },
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Workforce</p>
          <h2>Attendance</h2>
          <p className="text-soft">Today's status across your organization.</p>
        </div>
      </div>

      <div className="ems-stat-grid">
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-success"><FiUserCheck size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.Present}</div><div className="ems-stat-label">Present</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-danger"><FiUserX size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.Absent}</div><div className="ems-stat-label">Absent</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-accent"><FiClock size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts.Late}</div><div className="ems-stat-label">Late</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-info"><FiCalendar size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : counts['On Leave']}</div><div className="ems-stat-label">On Leave</div></div>
        </div>
      </div>

      <motion.div className="ems-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ padding: 20 }}>
        <div className="ems-card-header" style={{ marginBottom: 6 }}>
          <h3>Attendance Rate</h3>
        </div>
        <div className="ems-attendance-rate-bar">
          <div className="ems-attendance-rate-fill" style={{ width: `${attendancePct}%` }} />
        </div>
        <p className="text-faint" style={{ marginTop: 8, fontSize: '0.82rem' }}>{attendancePct}% of employees present or on time today</p>
      </motion.div>

      <div className="ems-dashboard-grid">
        <div className="ems-card ems-chart-card">
          <div className="ems-card-header"><h3>Weekly Attendance</h3></div>
          <div style={{ padding: '4px 20px 20px', height: 240 }}>
            {weekly.length ? <Bar data={weeklyData} options={weeklyOptions} /> : <p className="text-faint">No attendance marked this week yet.</p>}
          </div>
        </div>
        <div className="ems-card ems-chart-card">
          <div className="ems-card-header"><h3>Monthly Trend</h3></div>
          <div style={{ padding: '4px 20px 20px', height: 240 }}>
            {monthly.length ? <Line data={monthlyData} options={monthlyOptions} /> : <p className="text-faint">Not enough history yet.</p>}
          </div>
        </div>
      </div>

      <div className="ems-card ems-table-card">
        <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}><h3>Employee Attendance</h3></div>
        <div className="ems-table-scroll">
          <table className="ems-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Status</th>
                <th>Check-in</th>
                <th>Mark today</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div className="ems-employee-cell">
                      <Avatar firstName={emp.firstName} lastName={emp.lastName} size="sm" />
                      <span>{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td>{emp.department || '—'}</td>
                  <td><span className={`ems-badge ems-badge-${STATUS_TONE[emp.attendance.status]}`}>{emp.attendance.status}</span></td>
                  <td className="text-mono" style={{ fontSize: '0.82rem' }}>{emp.attendance.checkIn}</td>
                  <td>
                    <select
                      className="ems-select"
                      value={emp.attendance.status}
                      disabled={savingEmployeeId === emp.id}
                      onChange={(e) => handleStatusChange(emp.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceComponent;