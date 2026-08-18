import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiShield, FiLock, FiUser } from 'react-icons/fi';
import { login as loginRequest } from '../services/AuthService';
import { useAuth } from '../context/AuthContext';
import './AdminLoginComponent.css';

const AdminLoginComponent = () => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    loginRequest(username, password)
      .then((data) => {
        if (data.role !== 'ADMIN') {
          // This portal is not a real second security boundary — the JWT/role
          // check on every backend endpoint is what actually protects data.
          // This is a UX guard so non-admins land on the right screen.
          logout();
          setError('This portal is for platform administrators only. Use the regular sign-in page instead.');
          return;
        }
        login(data);
        toast.success('Welcome back, administrator.');
        navigate('/', { replace: true });
      })
      .catch((err) => {
        setError(err.response?.status === 401 ? 'Incorrect username or password.' : (err.friendlyMessage || 'Login failed.'));
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="ems-admin-login-page">
      <form className="ems-admin-login-card" onSubmit={handleSubmit}>
        <div className="ems-admin-login-icon"><FiShield size={22} /></div>
        <h2>Platform Administration</h2>
        <p className="text-faint" style={{ marginBottom: 24 }}>Restricted access — administrators only.</p>

        <div className="ems-field">
          <label className="ems-label" htmlFor="admin-username">Username</label>
          <div className="ems-input-icon-wrap">
            <FiUser className="ems-input-icon" />
            <input id="admin-username" className="ems-input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
          </div>
        </div>
        <div className="ems-field">
          <label className="ems-label" htmlFor="admin-password">Password</label>
          <div className="ems-input-icon-wrap">
            <FiLock className="ems-input-icon" />
            <input id="admin-password" type="password" className="ems-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        </div>

        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{error}</div>}

        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Verifying…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
};

export default AdminLoginComponent;