import { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiLock, FiUser } from 'react-icons/fi';
import { login as loginRequest } from '../services/AuthService';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/common/AuthLayout';
import './LoginComponent.css';

const LoginComponent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login } = useAuth();

  const audience = searchParams.get('as') === 'hr' ? 'hr' : 'employee';
  const setAudience = (value) => setSearchParams({ as: value });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    loginRequest(username, password)
      .then((data) => {
        login(data); // { token, username, role, employeeId }
        toast.success(`Welcome back, ${data.username}.`);
        const redirectTo = location.state?.from ?? '/';
        navigate(redirectTo, { replace: true });
      })
      .catch((err) => {
        setError(err.response?.status === 401 ? 'Incorrect username or password.' : (err.response?.data || err.friendlyMessage || 'Login failed.'));
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <AuthLayout
      title={audience === 'hr' ? 'Welcome back, HR' : 'Welcome back'}
      subtitle={audience === 'hr'
        ? "Sign in to manage your company's employees, attendance, and leave."
        : 'Sign in to view your attendance, leave balance, and profile.'}
    >
      <form className="ems-login-card" onSubmit={handleSubmit}>
        <div className="ems-login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={audience === 'employee'}
            className={`ems-login-tab ${audience === 'employee' ? 'active' : ''}`}
            onClick={() => setAudience('employee')}
          >
            Employee
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={audience === 'hr'}
            className={`ems-login-tab ${audience === 'hr' ? 'active' : ''}`}
            onClick={() => setAudience('hr')}
          >
            HR
          </button>
        </div>

        <h2>{audience === 'hr' ? 'HR Sign In' : 'Employee Sign In'}</h2>
        <p className="text-soft" style={{ marginBottom: 20 }}>Enter your credentials to continue</p>
        <div className="ems-field">
          <label className="ems-label" htmlFor="username">Username</label>
          <div className="ems-input-icon-wrap">
            <FiUser className="ems-input-icon" />
            <input
              id="username"
              className="ems-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>
        </div>

        <div className="ems-field">
          <label className="ems-label" htmlFor="password">Password</label>
          <div className="ems-input-icon-wrap">
            <FiLock className="ems-input-icon" />
            <input
              id="password"
              type="password"
              className="ems-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{typeof error === 'string' ? error : 'Something went wrong.'}</div>}

        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>

        {audience === 'employee' ? (
          <p className="ems-auth-switch">Got an invite link from HR? <Link to="/register">Activate your account</Link></p>
        ) : (
          <p className="ems-auth-switch">New company? <Link to="/register-hr">Register your business</Link></p>
        )}
      </form>
      <p className="ems-auth-admin-link">Platform administrator? <Link to="/admin-login">Sign in here</Link></p>
    </AuthLayout>
  );
};

export default LoginComponent;