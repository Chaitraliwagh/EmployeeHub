import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLock, FiUser, FiMail } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { register } from '../services/AuthService';
import { previewInvite } from '../services/EmployeeService';
import './LoginComponent.css';

const RegisterComponent = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [invitePreview, setInvitePreview] = useState(null);
  const [inviteError, setInviteError] = useState('');
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setInviteError('This page needs a valid invite link from HR.');
      return;
    }
    previewInvite(token)
      .then((res) => setInvitePreview(res.data))
      .catch((err) => setInviteError(err.response?.data || 'This invitation link is invalid or has expired.'));
  }, [token]);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setSubmitting(true);
    register({ username: form.username.trim(), password: form.password, invitationToken: token })
      .then(() => {
        toast.success('Your account is ready. Please sign in.');
        navigate('/login', { replace: true });
      })
      .catch((err) => setError(err.response?.data || err.friendlyMessage || 'We could not create your account.'))
      .finally(() => setSubmitting(false));
  };

  if (inviteError) {
    return (
      <div className="ems-login-page">
        <div className="ems-login-card">
          <h2>Invite link needed</h2>
          <p className="text-soft" style={{ marginTop: 8 }}>{typeof inviteError === 'string' ? inviteError : 'This invitation link is invalid.'}</p>
          <p className="ems-auth-switch" style={{ marginTop: 16 }}>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    );
  }

  return (
    <div className="ems-login-page">
      <form className="ems-login-card" onSubmit={submit}>
        <h2>Join EmployeeHub</h2>
        {invitePreview ? (
          <p className="text-soft" style={{ marginBottom: 20 }}>
            <FiMail style={{ marginRight: 6 }} />Welcome, <strong>{invitePreview.employeeName}</strong> ({invitePreview.employeeCode}) — set up your login below.
          </p>
        ) : (
          <p className="text-soft" style={{ marginBottom: 20 }}>Checking your invite…</p>
        )}
        <div className="ems-field"><label className="ems-label" htmlFor="new-username">Username</label><div className="ems-input-icon-wrap"><FiUser className="ems-input-icon" /><input id="new-username" className="ems-input" value={form.username} onChange={update('username')} required /></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="new-password">Password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input id="new-password" className="ems-input" type="password" minLength="6" value={form.password} onChange={update('password')} required /></div></div>
        <div className="ems-field"><label className="ems-label" htmlFor="confirm-password">Confirm password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input id="confirm-password" className="ems-input" type="password" minLength="6" value={form.confirmPassword} onChange={update('confirmPassword')} required /></div></div>
        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{typeof error === 'string' ? error : 'Something went wrong.'}</div>}
        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting || !invitePreview} style={{ width: '100%' }}>{submitting ? 'Creating account…' : 'Create account'}</button>
        <p className="ems-auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
};

export default RegisterComponent;