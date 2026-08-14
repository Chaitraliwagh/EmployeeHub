import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiLock, FiUser } from 'react-icons/fi';
import { login as loginRequest } from '../services/AuthService';
import { useAuth } from '../context/AuthContext';
import './LoginComponent.css';

const LoginComponent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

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
        const redirectTo = location.state?.from ?? (data.role === 'EMPLOYEE' ? '/my-workspace' : '/');
        navigate(redirectTo, { replace: true });
      })
      .catch((err) => {
        console.error('Login failed', err);
        setError(err.response?.status === 401 ? 'Incorrect username or password.' : (err.friendlyMessage || 'Login failed.'));
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="ems-login-page">
      <form className="ems-login-card" onSubmit={handleSubmit}>
        <h2>Nimbus HR</h2>
        <p className="text-soft" style={{ marginBottom: 20 }}>Sign in to continue</p>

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

        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{error}</div>}

        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="ems-auth-switch">New employee? <Link to="/register">Create your account</Link></p>
      </form>
    </div>
  );
};

export default LoginComponent;
