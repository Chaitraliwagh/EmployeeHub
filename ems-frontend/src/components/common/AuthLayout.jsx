import { FiCheckCircle, FiGrid } from 'react-icons/fi';
import './AuthLayout.css';

const DEFAULT_HIGHLIGHTS = [
  'Role-based access for Admin, HR, and Employees',
  'Real-time attendance, leave, and performance tracking',
  'Company-isolated data — your workspace, your rules',
];

const AuthLayout = ({ eyebrow = 'EmployeeHub', title, subtitle, highlights = DEFAULT_HIGHLIGHTS, children }) => (
  <div className="ems-auth-shell">
    <aside className="ems-auth-brand-panel">
      <div className="ems-auth-brand-glow" aria-hidden="true" />
      <div className="ems-auth-brand-content">
        <div className="ems-auth-logo ems-auth-fade" style={{ '--d': '0s' }}><FiGrid size={20} /></div>
        <span className="ems-auth-eyebrow ems-auth-fade" style={{ '--d': '0.05s' }}>{eyebrow}</span>
        <h1 className="ems-auth-fade" style={{ '--d': '0.1s' }}>{title}</h1>
        {subtitle && <p className="ems-auth-subtitle ems-auth-fade" style={{ '--d': '0.16s' }}>{subtitle}</p>}
        <ul className="ems-auth-highlights">
          {highlights.map((item, i) => (
            <li key={item} className="ems-auth-fade" style={{ '--d': `${0.22 + i * 0.06}s` }}>
              <FiCheckCircle size={16} /><span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
    <main className="ems-auth-form-panel">
      <div className="ems-auth-form-wrap ems-animate-in">{children}</div>
    </main>
  </div>
);

export default AuthLayout;