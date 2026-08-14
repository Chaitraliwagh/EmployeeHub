// Central place for dropdown options so the form, filters and dashboard
// all stay in sync. Update this list when your backend's enums change.

export const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Human Resources',
  'Finance',
  'Sales',
  'Marketing',
  'Customer Support',
  'Operations',
];

export const DESIGNATIONS = [
  'Intern',
  'Associate',
  'Software Engineer',
  'Senior Software Engineer',
  'Team Lead',
  'Manager',
  'Senior Manager',
  'Director',
  'VP',
];

// Keys MUST match what the backend will send/accept once the Status
// column is added (see backend notes). Falls back gracefully if a
// record doesn't have a status yet.
export const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active', tone: 'success' },
  { value: 'INACTIVE', label: 'Inactive', tone: 'danger' },
  { value: 'ON_LEAVE', label: 'On Leave', tone: 'warning' },
];

export function getStatusMeta(status) {
  return (
    STATUS_OPTIONS.find((s) => s.value === status) || {
      value: 'ACTIVE',
      label: 'Active',
      tone: 'success',
    }
  );
}

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];
