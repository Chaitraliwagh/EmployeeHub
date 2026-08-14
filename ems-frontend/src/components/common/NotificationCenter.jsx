import { useEffect, useMemo, useRef, useState } from 'react';
import { FiBell, FiUserPlus, FiEdit2, FiCalendar, FiGift, FiAward, FiCheck, FiTrash2 } from 'react-icons/fi';
import {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  clearAllNotifications,
  formatRelativeTime,
} from '../../services/NotificationService';
import { getSettings } from '../../services/SettingsService';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import './NotificationCenter.css';

const ICONS = {
  employee_added: FiUserPlus,
  employee_updated: FiEdit2,
  employee_deleted: FiUserPlus,
  leave: FiCalendar,
  birthday: FiGift,
  anniversary: FiAward,
};

const NotificationCenter = () => {
  const [items, setItems] = useState([]);
  const [prefs, setPrefs] = useState(() => getSettings().notifications);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    listNotifications()
      .then(setItems)
      .catch((error) => console.error('Error loading notifications', error));
  }, []);

  useEffect(() => {
    const handleSettingsChanged = () => setPrefs(getSettings().notifications);
    window.addEventListener('ems-settings-changed', handleSettingsChanged);
    return () => window.removeEventListener('ems-settings-changed', handleSettingsChanged);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const visibleItems = useMemo(
    () => items.filter((n) => prefs[n.type] !== false),
    [items, prefs]
  );
  const unreadCount = visibleItems.filter((n) => !n.read).length;

  useEscapeKey(() => setOpen(false), open);

  const handleMarkRead = (id) => {
    markNotificationRead(id)
      .then(setItems)
      .catch((error) => console.error('Error marking notification read', error));
  };
  const handleMarkAllRead = () => {
    markAllNotificationsRead()
      .then(setItems)
      .catch((error) => console.error('Error marking all read', error));
  };
  const handleClearAll = () => {
    clearAllNotifications()
      .then(setItems)
      .catch((error) => console.error('Error clearing notifications', error));
  };

  return (
    <div className="ems-notif-container" ref={containerRef}>
      <button
        className="ems-btn ems-btn-ghost ems-btn-icon"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        onClick={() => setOpen((o) => !o)}
      >
        <FiBell size={18} />
        {unreadCount > 0 && <span className="ems-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="ems-notif-panel ems-animate-in" role="menu">
          <div className="ems-notif-panel-header">
            <strong>Notifications</strong>
            <div className="ems-notif-panel-actions">
              <button onClick={handleMarkAllRead} disabled={unreadCount === 0}>
                <FiCheck size={12} /> Mark all read
              </button>
              <button onClick={handleClearAll} disabled={items.length === 0}>
                <FiTrash2 size={12} /> Clear
              </button>
            </div>
          </div>

          <div className="ems-notif-list">
            {visibleItems.length === 0 && (
              <div className="ems-notif-empty text-faint">You're all caught up.</div>
            )}
            {visibleItems.map((n) => {
              const Icon = ICONS[n.type] || FiBell;
              return (
                <button
                  key={n.id}
                  className={`ems-notif-item ${n.read ? '' : 'unread'}`}
                  onClick={() => handleMarkRead(n.id)}
                >
                  <span className={`ems-notif-icon ems-notif-icon-${n.type}`}><Icon size={14} /></span>
                  <span className="ems-notif-text">
                    <strong>{n.title}</strong>
                    <span className="text-faint">{n.message}</span>
                    <span className="ems-notif-time">{formatRelativeTime(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className="ems-notif-dot" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;