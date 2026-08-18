import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiLock, FiBriefcase, FiMail, FiPhone, FiGlobe } from 'react-icons/fi';
import { registerHr } from '../services/AuthService';
import AuthLayout from '../components/common/AuthLayout';
import './LoginComponent.css';

const EMPTY_FORM = {
  username: '', password: '', confirmPassword: '',
  contactName: '', contactPhone: '', contactDesignation: '',
  companyName: '', businessEmail: '', website: '',
};

const HrRegisterComponent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setSubmitting(true);
    registerHr(form)
      .then((message) => {
        setSuccess(typeof message === 'string' ? message : 'Registration received — pending admin verification.');
      })
      .catch((err) => setError(err.response?.data || err.friendlyMessage || 'Registration failed.'))
      .finally(() => setSubmitting(false));
  };

  if (success) {
    return (
      <AuthLayout title="Almost there" subtitle="One more step before you can sign in.">
        <div className="ems-login-card">
          <h2>Registration received</h2>
          <p className="text-soft" style={{ marginTop: 8 }}>{success}</p>
          <button className="ems-btn ems-btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => navigate('/login?as=hr')}>
            Go to sign in
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Bring your company online"
      subtitle="Set up your HR workspace — an admin verifies your company before you can sign in."
      highlights={[
        'One dashboard for employees, leave, and attendance',
        'Verified by our team before you get access',
        'Your data stays isolated to your company',
      ]}
    >
      <form className="ems-login-card" onSubmit={submit}>
        <h2>Register your company</h2>
        <p className="text-soft" style={{ marginBottom: 20 }}>Fill in your company and account details below.</p>

        <p className="ems-page-eyebrow">Company details</p>
        <div className="ems-field"><label className="ems-label">Company name</label><div className="ems-input-icon-wrap"><FiBriefcase className="ems-input-icon" /><input className="ems-input" value={form.companyName} onChange={update('companyName')} required /></div></div>
        <div className="ems-field"><label className="ems-label">Business email</label><div className="ems-input-icon-wrap"><FiMail className="ems-input-icon" /><input className="ems-input" type="email" value={form.businessEmail} onChange={update('businessEmail')} required /></div></div>
        <div className="ems-field"><label className="ems-label">Website (optional)</label><div className="ems-input-icon-wrap"><FiGlobe className="ems-input-icon" /><input className="ems-input" value={form.website} onChange={update('website')} /></div></div>

        <p className="ems-page-eyebrow" style={{ marginTop: 12 }}>Your details</p>
        <div className="ems-field"><label className="ems-label">Full name</label><div className="ems-input-icon-wrap"><FiUser className="ems-input-icon" /><input className="ems-input" value={form.contactName} onChange={update('contactName')} required /></div></div>
        <div className="ems-field"><label className="ems-label">Phone</label><div className="ems-input-icon-wrap"><FiPhone className="ems-input-icon" /><input className="ems-input" value={form.contactPhone} onChange={update('contactPhone')} /></div></div>
        <div className="ems-field"><label className="ems-label">Designation</label><div className="ems-input-icon-wrap"><FiBriefcase className="ems-input-icon" /><input className="ems-input" value={form.contactDesignation} onChange={update('contactDesignation')} placeholder="e.g. HR Manager" /></div></div>

        <p className="ems-page-eyebrow" style={{ marginTop: 12 }}>Login credentials</p>
        <div className="ems-field"><label className="ems-label">Username</label><div className="ems-input-icon-wrap"><FiUser className="ems-input-icon" /><input className="ems-input" value={form.username} onChange={update('username')} required /></div></div>
        <div className="ems-field"><label className="ems-label">Password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input className="ems-input" type="password" minLength="6" value={form.password} onChange={update('password')} required /></div></div>
        <div className="ems-field"><label className="ems-label">Confirm password</label><div className="ems-input-icon-wrap"><FiLock className="ems-input-icon" /><input className="ems-input" type="password" minLength="6" value={form.confirmPassword} onChange={update('confirmPassword')} required /></div></div>

        {error && <div className="ems-error-text" style={{ marginBottom: 12 }}>{typeof error === 'string' ? error : 'Something went wrong.'}</div>}

        <button type="submit" className="ems-btn ems-btn-primary" disabled={submitting} style={{ width: '100%' }}>
          {submitting ? 'Submitting…' : 'Register company'}
        </button>
        <p className="ems-auth-switch">Already verified? <Link to="/login?as=hr">Sign in</Link></p>
      </form>
    </AuthLayout>
  );
};

export default HrRegisterComponent;