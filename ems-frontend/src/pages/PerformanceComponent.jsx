import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Bar } from 'react-chartjs-2';
import { FiTrendingUp, FiTarget, FiCheckSquare, FiAward, FiEdit2 } from 'react-icons/fi';
import { listEmployees } from '../services/EmployeeService';
import { listPerformance, upsertPerformance } from '../services/PerformanceService';
import PerformanceReviewModal from '../components/performance/PerformanceReviewModal';
import Avatar from '../components/common/Avatar';
import '../components/dashboard/chartSetup';
import { useChartColors } from '../hooks/useChartColors';
import '../pages/DashboardComponent.css';
import './PerformanceComponent.css';

const EMPTY_PERF = { score: 0, attendance: 0, tasksCompleted: 0, goalsCompleted: 0, goalsTotal: 6 };

const PerformanceComponent = () => {
  const c = useChartColors();
  const [employees, setEmployees] = useState([]);
  const [perfByEmployee, setPerfByEmployee] = useState({});
  const [loading, setLoading] = useState(true);

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([listEmployees(), listPerformance()])
      .then(([empRes, reviews]) => {
        setEmployees(empRes.data ?? []);
        const map = {};
        reviews.forEach((r) => { map[r.employeeId] = r; });
        setPerfByEmployee(map);
      })
      .catch((error) => {
        console.error('Error loading performance page', error);
        toast.error('Could not load performance data.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const rows = useMemo(
    () => employees
      .map((e) => ({ ...e, perf: perfByEmployee[e.id] ?? EMPTY_PERF }))
      .sort((a, b) => b.perf.score - a.perf.score),
    [employees, perfByEmployee]
  );

  const reviewedRows = useMemo(() => rows.filter((r) => perfByEmployee[r.id]), [rows, perfByEmployee]);

  const avg = (key) =>
    reviewedRows.length
      ? Math.round(reviewedRows.reduce((sum, r) => sum + r.perf[key], 0) / reviewedRows.length)
      : 0;

  const topPerformers = reviewedRows.slice(0, 5);

  const chartData = {
    labels: topPerformers.map((r) => `${r.firstName} ${r.lastName?.[0] ?? ''}.`),
    datasets: [{
      label: 'Performance score',
      data: topPerformers.map((r) => r.perf.score),
      backgroundColor: c.brand,
      borderRadius: 6,
      barThickness: 28,
    }],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: c.text, font: { size: 11 } } },
      y: { min: 0, max: 100, grid: { color: c.grid }, ticks: { color: c.text, font: { size: 11 } } },
    },
  };

  const handleSaveReview = (formValues) => {
    if (!editingEmployee) return;
    setSaving(true);
    upsertPerformance(editingEmployee.id, formValues)
      .then((saved) => {
        setPerfByEmployee((prev) => ({ ...prev, [editingEmployee.id]: saved }));
        toast.success('Performance review saved.');
        setEditingEmployee(null);
      })
      .catch((error) => {
        console.error('Error saving performance review', error);
        toast.error(error.friendlyMessage || 'Could not save review.');
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Workforce</p>
          <h2>Performance</h2>
          <p className="text-soft">Scores, goals and task completion across your team.</p>
        </div>
      </div>

      <div className="ems-stat-grid">
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-brand"><FiTrendingUp size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : `${avg('score')}%`}</div><div className="ems-stat-label">Avg. performance</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-success"><FiCheckSquare size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : `${avg('attendance')}%`}</div><div className="ems-stat-label">Avg. attendance</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-accent"><FiTarget size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : avg('tasksCompleted')}</div><div className="ems-stat-label">Avg. tasks done</div></div>
        </div>
        <div className="ems-card ems-stat-card">
          <div className="ems-stat-icon ems-stat-icon-info"><FiAward size={20} /></div>
          <div><div className="ems-stat-value">{loading ? '—' : `${avg('goalsCompleted')}/6`}</div><div className="ems-stat-label">Avg. goals met</div></div>
        </div>
      </div>

      <div className="ems-dashboard-grid">
        <div className="ems-card ems-chart-card">
          <div className="ems-card-header"><h3>Top Performers</h3></div>
          <div style={{ padding: '4px 20px 20px', height: 240 }}>
            {topPerformers.length ? <Bar data={chartData} options={chartOptions} /> : <p className="text-faint">No reviews recorded yet.</p>}
          </div>
        </div>

        <div className="ems-card">
          <div className="ems-card-header"><h3>Top 5 Ranking</h3></div>
          {topPerformers.length ? (
            <ul className="ems-ranking-list">
              {topPerformers.map((r, i) => (
                <motion.li key={r.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                  <span className="ems-rank-number">{i + 1}</span>
                  <Avatar firstName={r.firstName} lastName={r.lastName} size="sm" />
                  <div className="ems-rank-info">
                    <strong>{r.firstName} {r.lastName}</strong>
                    <span className="text-faint">{r.department || 'No department'}</span>
                  </div>
                  <span className="ems-rank-score">{r.perf.score}%</span>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-faint" style={{ padding: '0 20px 20px' }}>No reviews recorded yet.</p>
          )}
        </div>
      </div>

      <div className="ems-card ems-table-card">
        <div className="ems-card-header" style={{ padding: '18px 20px 8px' }}><h3>All Employees</h3></div>
        <div className="ems-table-scroll">
          <table className="ems-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Score</th>
                <th>Attendance</th>
                <th>Tasks Completed</th>
                <th>Goals</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="ems-employee-cell">
                      <Avatar firstName={r.firstName} lastName={r.lastName} size="sm" />
                      <span>{r.firstName} {r.lastName}</span>
                    </div>
                  </td>
                  <td><strong>{r.perf.score}%</strong></td>
                  <td>{r.perf.attendance}%</td>
                  <td>{r.perf.tasksCompleted}</td>
                  <td>{r.perf.goalsCompleted}/{r.perf.goalsTotal}</td>
                  <td>
                    <button
                      className="ems-btn ems-btn-outline ems-btn-sm"
                      onClick={() => setEditingEmployee(r)}
                    >
                      <FiEdit2 size={14} /> {perfByEmployee[r.id] ? 'Edit' : 'Rate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PerformanceReviewModal
        open={!!editingEmployee}
        employee={editingEmployee}
        initialValues={editingEmployee ? (perfByEmployee[editingEmployee.id] ?? EMPTY_PERF) : EMPTY_PERF}
        loading={saving}
        onSave={handleSaveReview}
        onCancel={() => { if (!saving) setEditingEmployee(null); }}
      />
    </div>
  );
};

export default PerformanceComponent;