import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHash, FiLock, FiUser } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { register } from '../services/AuthService';
import './LoginComponent.css';

const RegisterComponent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', employeeId: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setSubmitting(true);
    register({ username: form.username.trim(), password: form.password, role: 'EMPLOYEE', employeeId: Number(form.employeeId) })
      .then(() => {
        toast.success('Your account is ready. Please sign in.');
        navigate('/login', { replace: true });
      })
      .catch((err) => setError(err.friendlyMessage || 'We could not create your account.'))
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="ems-login-page">
      <form className="ems-login-card" onSubmit={submit}>
        <h2>Join Nimbus HR</h2>
        <p className="text-soft" style={{ marginBottom: 20 }}>Create your employee workspace</p>
        <div className="ems-field"><label className="ems-label" htmlFor="employee-id">Employee ID</label><div className="ems-input-icon-wrap"><FiHash className="ems-input-icon" /><input id="employee-id" className="ems-input" type="number" min="1" value={form.employeeId} onChange={update('employeeId')} required /></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="new-username">Username</label><div className="ems-input-icon-wrap"><FiUser className="ems-input-icon" /><input id="new-username" className="ems-input" value={form.username} onChange={update('username')} required /></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="new-password">Password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input id="new-password" className="ems-input" type="password" minLength="6" value={form.password} onChange={update('password')} required /></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="confirm-password">Confirm password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input id="confirm-password" className="ems-input" type="password" minLength="6" value={form.confirmPassword} onChange={update('confirmPassword')} required /></div></div>
        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{error}</div>}
        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting} style={{ width: '100%' }}>{submitting ? 'Creating account…' : 'Create account'}</button>
        <p className="ems-auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
};

export default RegisterComponent;
