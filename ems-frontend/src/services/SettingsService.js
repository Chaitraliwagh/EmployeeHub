// ============================================================
// SETTINGS — frontend-only persistence.
//
// There's no authentication/user-profile backend yet (this app has a
// single implied "Admin User"), so profile fields and preferences are
// stored in localStorage rather than a real user record.
//
// To make this real:
//   1. Add a `User` entity (id, displayName, email, role) + auth.
//   2. Add GET/PUT /api/users/me for profile fields.
//   3. Add a `UserPreferences` entity (or JSON column) for notification
//      and workspace preferences, with GET/PUT /api/users/me/preferences.
//   4. Swap the functions below for axios calls.
// ============================================================

const STORAGE_KEY = 'ems-settings';

const DEFAULTS = {
  displayName: 'Admin User',
  email: 'admin@nimbushr.com',
  notifications: {
    employee_added: true,
    employee_updated: true,
    leave: true,
    birthday: true,
    anniversary: true,
  },
  defaultPageSize: 10,
  sidebarDefaultCollapsed: false,
};

export function getSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    // Merge with defaults so new preference keys added later don't
    // break for people with an older settings object already saved.
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed, notifications: { ...DEFAULTS.notifications, ...(parsed.notifications || {}) } };
  } catch (error) {
    console.error('Error reading settings from localStorage', error);
    return DEFAULTS;
  }
}

export function saveSettings(settings) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  // Same-tab components (e.g. the notification bell) can't rely on the
  // browser's `storage` event, which only fires in *other* tabs — so we
  // broadcast our own event whenever settings change.
  window.dispatchEvent(new Event('ems-settings-changed'));
  return settings;
}

export function updateSettings(partial) {
  const next = { ...getSettings(), ...partial };
  return saveSettings(next);
}
