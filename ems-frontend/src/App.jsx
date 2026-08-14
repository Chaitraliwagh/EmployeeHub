
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ErrorBoundary from './components/common/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoginComponent from './pages/LoginComponent';
import RegisterComponent from './pages/RegisterComponent';


import { ThemeProvider } from './hooks/ThemeContext';
import { useTheme } from './hooks/useTheme';
import { getSettings } from './services/SettingsService';
import Sidebar from './components/layout/Sidebar';
import HeaderComponent from './components/HeaderComponent';
import FooterComponent from './components/FooterComponent';

// ADD this instead, near your other imports:
import { lazy, Suspense, useState } from 'react';
const CompanyManagementComponent = lazy(() => import('./pages/CompanyManagementComponent'));

const DashboardComponent = lazy(() => import('./pages/DashboardComponent'));
const ListEmployeeComponent = lazy(() => import('./components/ListEmployeeComponent'));
const EmployeeComponent = lazy(() => import('./components/EmployeeComponent'));
const EditEmployeeComponent = lazy(() => import('./components/EditEmployeeComponent'));
const EmployeeProfileComponent = lazy(() => import('./pages/EmployeeProfileComponent'));
const DepartmentsComponent = lazy(() => import('./pages/DepartmentsComponent'));
const AttendanceComponent = lazy(() => import('./pages/AttendanceComponent'));
const LeaveManagementComponent = lazy(() => import('./pages/LeaveManagementComponent'));
const PerformanceComponent = lazy(() => import('./pages/PerformanceComponent'));
const ReportsComponent = lazy(() => import('./pages/ReportsComponent'));
const SettingsComponent = lazy(() => import('./pages/SettingsComponent'));
const EmployeeWorkspaceComponent = lazy(() => import('./pages/EmployeeWorkspaceComponent'));
const UserManagementComponent = lazy(() => import('./pages/UserManagementComponent'));
const NotFoundComponent = lazy(() => import('./pages/NotFoundComponent'));

import './App.css';
import './components/common/common.css';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/employees': 'Employees',
  '/add-employee': 'Add Employee',
  '/departments': 'Departments',
  '/attendance': 'Attendance',
  '/leave': 'Leave Management',
  '/performance': 'Performance',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/my-workspace': 'My Workspace',
  '/users': 'User Management',
};

function usePageTitle() {
  const location = useLocation();
  if (PAGE_TITLES[location.pathname]) return PAGE_TITLES[location.pathname];
  if (location.pathname.startsWith('/edit-employee')) return 'Edit Employee';
  if (location.pathname.startsWith('/employees/')) return 'Employee Profile';
  return 'Nimbus HR';
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        <Suspense fallback={<div className="ems-page-loading">Loading…</div>}>
          <Routes location={location}>
            <Route path="/" element={<ProtectedRoute roles={['ADMIN', 'HR']}><DashboardComponent /></ProtectedRoute>} />
            <Route path="/employees" element={<ProtectedRoute roles={['ADMIN', 'HR']}><ListEmployeeComponent /></ProtectedRoute>} />
            <Route path="/employees/:id" element={<ProtectedRoute roles={['ADMIN', 'HR']}><EmployeeProfileComponent /></ProtectedRoute>} />
            <Route path="/add-employee" element={<ProtectedRoute roles={['ADMIN', 'HR']}><EmployeeComponent /></ProtectedRoute>} />
            <Route path="/edit-employee/:id" element={<ProtectedRoute roles={['ADMIN', 'HR']}><EditEmployeeComponent /></ProtectedRoute>} />
            <Route path="/departments" element={<ProtectedRoute roles={['ADMIN', 'HR']}><DepartmentsComponent /></ProtectedRoute>} />
            <Route path="/attendance" element={<ProtectedRoute roles={['ADMIN', 'HR']}><AttendanceComponent /></ProtectedRoute>} />
            <Route path="/leave" element={<ProtectedRoute roles={['ADMIN', 'HR']}><LeaveManagementComponent /></ProtectedRoute>} />
            <Route path="/performance" element={<ProtectedRoute roles={['ADMIN', 'HR']}><PerformanceComponent /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute roles={['ADMIN', 'HR']}><ReportsComponent /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute roles={['ADMIN', 'HR']}><SettingsComponent /></ProtectedRoute>} />
            <Route path="/my-workspace" element={<ProtectedRoute roles={['EMPLOYEE']}><EmployeeWorkspaceComponent /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute roles={['ADMIN']}><UserManagementComponent /></ProtectedRoute>} />
            
            <Route path="/companies" element={<ProtectedRoute roles={['ADMIN']}><CompanyManagementComponent /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundComponent />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
function Shell() {
  const [collapsed, setCollapsed] = useState(() => getSettings().sidebarDefaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const pageTitle = usePageTitle();

  // Close the mobile drawer whenever the route changes. Derived during
  // render (React's recommended pattern) instead of in an effect, so it
  // can't cause an extra render-then-effect round trip.
  const [lastPathname, setLastPathname] = useState(location.pathname);
  if (location.pathname !== lastPathname) {
    setLastPathname(location.pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
      />

      {mobileOpen && (
        <div className="ems-sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <div className="app-main">
        <HeaderComponent onMenuClick={() => setMobileOpen((o) => !o)} pageTitle={pageTitle} />
        <main className="app-content">
          <AnimatedRoutes />
        </main>
        <FooterComponent />
      </div>
    </div>
  );
}

function ThemedToasts() {
  const { theme } = useTheme();
  return (
    <ToastContainer
      position="top-right"
      autoClose={3200}
      newestOnTop
      closeOnClick
      pauseOnHover
      theme={theme}
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              <Route path="/login" element={<LoginComponent />} />
              <Route path="/register" element={<RegisterComponent />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <Shell />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </ErrorBoundary>
          <ThemedToasts />
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
