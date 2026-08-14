import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiCalendar,
  FiUserPlus,
  FiList,
  FiBriefcase,
  FiFileText,
  FiArrowRight,
} from 'react-icons/fi';
import { listEmployees } from '../services/EmployeeService';
import Avatar from '../components/common/Avatar';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import EmployeeGrowthChart from '../components/dashboard/EmployeeGrowthChart';
import DepartmentDistributionChart from '../components/dashboard/DepartmentDistributionChart';
import StatusBreakdownChart from '../components/dashboard/StatusBreakdownChart';
import UpcomingEvents from '../components/dashboard/UpcomingEvents';
import RecentActivity from '../components/dashboard/RecentActivity';
import { buildGrowthSeries, buildDepartmentDistribution, buildStatusBreakdown } from '../utils/dashboardStats';
import './DashboardComponent.css';

const cardMotion = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

const StatCard = ({ icon: Icon, label, value, tone = 'brand', hint, index }) => (
  <motion.div
    className="ems-card ems-stat-card"
    initial={cardMotion.initial}
    animate={cardMotion.animate}
    transition={{ duration: 0.25, delay: index * 0.05, ease: 'easeOut' }}
    whileHover={{ y: -3 }}
  >
    <div className={`ems-stat-icon ems-stat-icon-${tone}`}>
      <Icon size={20} />
    </div>
    <div>
      <div className="ems-stat-value">{value}</div>
      <div className="ems-stat-label">{label}</div>
      {hint && <div className="ems-stat-hint text-faint">{hint}</div>}
    </div>
  </motion.div>
);

const DashboardComponent = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listEmployees()
      .then((res) => setEmployees(res.data ?? []))
      .catch((error) => {
        console.error('Error loading dashboard data', error);
        toast.error('Could not load dashboard data.');
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => !e.status || e.status === 'ACTIVE').length;
    const inactive = employees.filter((e) => e.status === 'INACTIVE').length;
    const onLeave = employees.filter((e) => e.status === 'ON_LEAVE').length;

    const now = new Date();
    const newThisMonth = employees.filter((e) => {
      if (!e.joiningDate) return false;
      const d = new Date(e.joiningDate);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;

    const recent = [...employees]
      .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
      .slice(0, 5);

    return { total, active, inactive, onLeave, newThisMonth, recent };
  }, [employees]);

  const growthSeries = useMemo(() => buildGrowthSeries(employees, 6), [employees]);
  const departmentDistribution = useMemo(() => buildDepartmentDistribution(employees), [employees]);
  const statusBreakdown = useMemo(() => buildStatusBreakdown(employees), [employees]);

  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Overview</p>
          <h2>Welcome back 👋</h2>
          <p className="text-soft">Here's what's happening across your organization today.</p>
        </div>
      </div>

      <div className="ems-stat-grid">
        <StatCard
          index={0}
          icon={FiUsers}
          label="Total Employees"
          value={loading ? '—' : stats.total}
          tone="brand"
          hint={!loading && stats.newThisMonth > 0 ? `+${stats.newThisMonth} this month` : !loading ? 'No new hires this month' : undefined}
        />
        <StatCard
          index={1}
          icon={FiUserCheck}
          label="Active Employees"
          value={loading ? '—' : stats.active}
          tone="success"
          hint={!loading ? `${pct(stats.active)}% of workforce` : undefined}
        />
        <StatCard
          index={2}
          icon={FiUserX}
          label="Inactive Employees"
          value={loading ? '—' : stats.inactive}
          tone="info"
          hint={!loading ? `${pct(stats.inactive)}% of workforce` : undefined}
        />
        <StatCard
          index={3}
          icon={FiCalendar}
          label="On Leave"
          value={loading ? '—' : stats.onLeave}
          tone="accent"
          hint={!loading ? `${pct(stats.onLeave)}% of workforce` : undefined}
        />
      </div>

      <motion.div
        className="ems-quick-actions-row"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.25 }}
      >
        <button className="ems-quick-action" onClick={() => navigate('/add-employee')}>
          <FiUserPlus /> Add Employee
        </button>
        <button className="ems-quick-action" onClick={() => navigate('/employees')}>
          <FiList /> View Employees
        </button>
        <button className="ems-quick-action" onClick={() => navigate('/departments')}>
          <FiBriefcase /> Add Department
        </button>
        <button className="ems-quick-action" onClick={() => navigate('/reports')}>
          <FiFileText /> Generate Report
        </button>
      </motion.div>

      <div className="ems-dashboard-grid">
        <motion.div
          className="ems-card ems-chart-card"
          initial={cardMotion.initial}
          animate={cardMotion.animate}
          transition={{ duration: 0.25, delay: 0.1 }}
        >
          <div className="ems-card-header">
            <h3>Employee Growth</h3>
            <span className="text-faint" style={{ fontSize: '0.78rem' }}>Last 6 months</span>
          </div>
          <div style={{ padding: '4px 20px 20px' }}>
            {!loading && <EmployeeGrowthChart series={growthSeries} />}
          </div>
        </motion.div>

        <motion.div
          className="ems-card ems-chart-card"
          initial={cardMotion.initial}
          animate={cardMotion.animate}
          transition={{ duration: 0.25, delay: 0.15 }}
        >
          <div className="ems-card-header">
            <h3>Department Distribution</h3>
          </div>
          <div style={{ padding: '4px 12px 20px' }}>
            {!loading && departmentDistribution.length > 0 && (
              <DepartmentDistributionChart distribution={departmentDistribution} />
            )}
            {!loading && departmentDistribution.length === 0 && (
              <EmptyState variant="no-data" title="No department data" message="Employees will appear here by department once added." />
            )}
          </div>
        </motion.div>
      </div>

      <div className="ems-dashboard-grid ems-dashboard-grid-secondary">
        <motion.div
          className="ems-card ems-recent-card"
          initial={cardMotion.initial}
          animate={cardMotion.animate}
          transition={{ duration: 0.25, delay: 0.2 }}
        >
          <div className="ems-card-header">
            <h3>Recently Added Employees</h3>
            <button className="ems-btn ems-btn-ghost ems-btn-sm" onClick={() => navigate('/employees')}>
              View all <FiArrowRight />
            </button>
          </div>

          {!loading && stats.recent.length === 0 && (
            <EmptyState
              variant="no-data"
              actionLabel="Add Employee"
              onAction={() => navigate('/add-employee')}
            />
          )}

          <ul className="ems-recent-list">
            {stats.recent.map((emp) => (
              <li key={emp.id}>
                <Avatar firstName={emp.firstName} lastName={emp.lastName} size="sm" />
                <div className="ems-recent-info">
                  <strong>{emp.firstName} {emp.lastName}</strong>
                  <span className="text-faint">{emp.department || 'No department set'}</span>
                </div>
                <StatusBadge status={emp.status} />
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="ems-card ems-status-card"
          initial={cardMotion.initial}
          animate={cardMotion.animate}
          transition={{ duration: 0.25, delay: 0.25 }}
        >
          <div className="ems-card-header">
            <h3>Employee Status</h3>
          </div>
          <div style={{ padding: '4px 20px 20px' }}>
            {!loading && <StatusBreakdownChart breakdown={statusBreakdown} />}
          </div>
        </motion.div>
      </div>

      <div className="ems-dashboard-grid ems-dashboard-grid-secondary">
        <UpcomingEvents />
        <RecentActivity />
      </div>
    </div>
  );
};

export default DashboardComponent;
