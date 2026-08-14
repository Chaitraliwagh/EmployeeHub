import { useState } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiUser, FiMoon, FiSun, FiBell, FiLayout, FiSave } from 'react-icons/fi';
import { useTheme } from '../hooks/useTheme';
import { getSettings, saveSettings } from '../services/SettingsService';
import Avatar from '../components/common/Avatar';
import ToggleSwitch from '../components/common/ToggleSwitch';
import './SettingsComponent.css';

const NOTIF_OPTIONS = [
  { key: 'employee_added', label: 'New employee added' },
  { key: 'employee_updated', label: 'Employee profile updated' },
  { key: 'leave', label: 'Leave requests' },
  { key: 'birthday', label: 'Upcoming birthdays' },
  { key: 'anniversary', label: 'Work anniversaries' },
];

const cardMotion = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };

const SettingsComponent = () => {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState(() => getSettings());
  const [nameDraft, setNameDraft] = useState(settings.displayName);
  const [emailDraft, setEmailDraft] = useState(settings.email);

  const persist = (partial) => {
    const next = saveSettings({ ...settings, ...partial });
    setSettings(next);
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    persist({ displayName: nameDraft.trim() || 'Admin User', email: emailDraft.trim() });
    toast.success('Profile saved.');
  };

  const toggleNotification = (key, value) => {
    persist({ notifications: { ...settings.notifications, [key]: value } });
  };

  return (
    <div className="ems-page">
      <div className="ems-page-header">
        <div>
          <p className="ems-page-eyebrow">Account</p>
          <h2>Settings</h2>
          <p className="text-soft">Manage your profile, appearance, and notification preferences.</p>
        </div>
      </div>

      <div className="ems-settings-grid">
        <motion.div className="ems-card ems-settings-card" initial={cardMotion.initial} animate={cardMotion.animate}>
          <div className="ems-card-header">
            <h3><FiUser size={16} /> Profile</h3>
          </div>
          <form className="ems-settings-body" onSubmit={handleProfileSave}>
            <div className="ems-settings-profile-row">
              <Avatar firstName={nameDraft.split(' ')[0]} lastName={nameDraft.split(' ')[1] || ''} size="lg" />
              <div>
                <strong>{settings.displayName}</strong>
                <p className="text-faint" style={{ margin: 0 }}>HR Administrator</p>
              </div>
            </div>

            <div className="ems-field">
              <label className="ems-label" htmlFor="settings-name">Display Name</label>
              <input
                id="settings-name"
                className="ems-input"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
              />
            </div>
            <div className="ems-field">
              <label className="ems-label" htmlFor="settings-email">Email</label>
              <input
                id="settings-email"
                type="email"
                className="ems-input"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
              />
            </div>
            <p className="text-faint" style={{ fontSize: '0.76rem' }}>
              Stored locally — there's no user-authentication backend yet, so this profile isn't shared across devices.
            </p>
            <button type="submit" className="ems-btn ems-btn-primary" style={{ alignSelf: 'flex-start' }}>
              <FiSave /> Save Profile
            </button>
          </form>
        </motion.div>

        <motion.div className="ems-card ems-settings-card" initial={cardMotion.initial} animate={cardMotion.animate} transition={{ delay: 0.05 }}>
          <div className="ems-card-header">
            <h3>{theme === 'dark' ? <FiMoon size={16} /> : <FiSun size={16} />} Appearance</h3>
          </div>
          <div className="ems-settings-body">
            <div className="ems-settings-row">
              <div>
                <strong>Dark mode</strong>
                <p className="text-faint" style={{ margin: 0 }}>Switch between light and dark themes.</p>
              </div>
              <ToggleSwitch id="settings-theme" checked={theme === 'dark'} onChange={toggleTheme} />
            </div>
          </div>
        </motion.div>

        <motion.div className="ems-card ems-settings-card" initial={cardMotion.initial} animate={cardMotion.animate} transition={{ delay: 0.1 }}>
          <div className="ems-card-header">
            <h3><FiBell size={16} /> Notification Preferences</h3>
          </div>
          <div className="ems-settings-body">
            {NOTIF_OPTIONS.map((opt) => (
              <div className="ems-settings-row" key={opt.key}>
                <strong>{opt.label}</strong>
                <ToggleSwitch
                  id={`settings-notif-${opt.key}`}
                  checked={settings.notifications[opt.key]}
                  onChange={(val) => toggleNotification(opt.key, val)}
                />
              </div>
            ))}
            <p className="text-faint" style={{ fontSize: '0.76rem', marginTop: 4 }}>
              Turning a category off hides it from the notification bell immediately.
            </p>
          </div>
        </motion.div>

        <motion.div className="ems-card ems-settings-card" initial={cardMotion.initial} animate={cardMotion.animate} transition={{ delay: 0.15 }}>
          <div className="ems-card-header">
            <h3><FiLayout size={16} /> Workspace</h3>
          </div>
          <div className="ems-settings-body">
            <div className="ems-settings-row">
              <div>
                <strong>Employees per page</strong>
                <p className="text-faint" style={{ margin: 0 }}>Default page size on the Employees list.</p>
              </div>
              <select
                className="ems-select"
                style={{ width: 90 }}
                value={settings.defaultPageSize}
                onChange={(e) => persist({ defaultPageSize: Number(e.target.value) })}
              >
                {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="ems-settings-row">
              <div>
                <strong>Sidebar starts collapsed</strong>
                <p className="text-faint" style={{ margin: 0 }}>Applies the next time you load the app.</p>
              </div>
              <ToggleSwitch
                id="settings-sidebar"
                checked={settings.sidebarDefaultCollapsed}
                onChange={(val) => persist({ sidebarDefaultCollapsed: val })}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsComponent;
