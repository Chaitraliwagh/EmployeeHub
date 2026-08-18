import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiBriefcase,
  FiClock,
  FiCalendar,
  FiTrendingUp,
  FiBarChart2,
  FiSettings,
  FiChevronsLeft,
  FiChevronsRight,
  FiLogOut,
  FiUser,
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const HR_NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/employees', label: 'Employees', icon: FiUsers },
  { to: '/departments', label: 'Departments', icon: FiBriefcase },
  { to: '/attendance', label: 'Attendance', icon: FiClock },
  { to: '/leave', label: 'Leave Management', icon: FiCalendar },
  { to: '/performance', label: 'Performance', icon: FiTrendingUp },
  { to: '/reports', label: 'Reports', icon: FiBarChart2 },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

const ADMIN_NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: FiGrid, end: true },
  { to: '/companies', label: 'Companies', icon: FiBriefcase },
  { to: '/users', label: 'User Management', icon: FiShield },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

const EMPLOYEE_NAV_ITEMS = [
  { to: '/my-workspace', label: 'My Workspace', icon: FiUser },
];

const Sidebar = ({ collapsed, onToggle, mobileOpen }) => {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const navItems = auth?.role === 'EMPLOYEE'
    ? EMPLOYEE_NAV_ITEMS
    : auth?.role === 'ADMIN' ? ADMIN_NAV_ITEMS : HR_NAV_ITEMS;

  return (
    <aside className={`ems-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="ems-sidebar-brand">
        <div className="ems-sidebar-logo">N</div>
        {!collapsed && (
          <div className="ems-sidebar-brand-text">
            <strong>EmployeeHub</strong>
            <span>Console</span>
          </div>
        )}
      </div>

      <nav className="ems-sidebar-nav">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `ems-nav-link ${isActive ? 'active' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon className="ems-nav-icon" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {auth && !collapsed && (
        <div className="ems-sidebar-user">
          <strong>{auth.username}</strong>
          <span>{auth.role}</span>
        </div>
      )}

      <button className="ems-sidebar-logout" onClick={handleLogout}>
        <FiLogOut className="ems-nav-icon" />
        {!collapsed && <span>Log out</span>}
      </button>

      <button className="ems-sidebar-toggle" onClick={onToggle} aria-label="Toggle sidebar">
        {collapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
};

export default Sidebar;
