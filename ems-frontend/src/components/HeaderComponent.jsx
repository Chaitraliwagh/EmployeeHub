import { useEffect, useState } from 'react';
import { FiMenu } from 'react-icons/fi';
import Avatar from './common/Avatar';
import ThemeToggle from './common/ThemeToggle';
import NotificationCenter from './common/NotificationCenter';
import GlobalSearch from './common/GlobalSearch';
import { getSettings } from '../services/SettingsService';
import { useAuth } from '../context/AuthContext';
import './HeaderComponent.css';

const TODAY = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

// Top bar: mobile sidebar toggle, page title slot, date, global search,
// theme toggle, notifications, and user menu.
const HeaderComponent = ({ onMenuClick, pageTitle = 'Dashboard' }) => {
  const { auth } = useAuth();
  const [profile, setProfile] = useState(() => getSettings());

  useEffect(() => {
    const handleSettingsChanged = () => setProfile(getSettings());
    window.addEventListener('ems-settings-changed', handleSettingsChanged);
    return () => window.removeEventListener('ems-settings-changed', handleSettingsChanged);
  }, []);

  const [firstName, lastName = ''] = profile.displayName.split(' ');

  return (
    <header className="ems-topbar">
      <div className="ems-topbar-left">
        <button
          className="ems-btn ems-btn-ghost ems-btn-icon ems-topbar-menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <FiMenu size={20} />
        </button>
        <div>
          <h1 className="ems-topbar-title">{pageTitle}</h1>
          <span className="ems-topbar-date">{TODAY}</span>
        </div>
      </div>

      <GlobalSearch />

      <div className="ems-topbar-right">
        <ThemeToggle />
        <NotificationCenter />
        <div className="ems-topbar-user">
          <Avatar firstName={firstName} lastName={lastName} size="sm" />
          <div className="ems-topbar-user-text">
            <strong>{auth?.role === 'EMPLOYEE' ? auth.username : profile.displayName}</strong>
            <span>{auth?.role === 'EMPLOYEE' ? 'Employee' : auth?.role === 'ADMIN' ? 'Administrator' : 'HR Manager'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderComponent;
