// ============================================================
// DEMO DATA — not backed by the Spring Boot API.
//
// The employee model currently has no `dateOfBirth`, `joiningAnniversary`
// tracking, or an activity/audit log, so "Upcoming Events" and
// "Recent Activity" on the dashboard are illustrative only.
//
// To make these real:
//   1. Add `dateOfBirth` to the Employee entity/DTO for birthdays.
//   2. Add an `EmployeeAuditLog` (or similar) table + a
//      GET /api/activity endpoint for real activity history.
//   3. Swap the imports below for real service calls — the
//      components consuming this data (UpcomingEvents,
//      RecentActivity) don't need to change shape, just their
//      data source.
// ============================================================

export const DEMO_UPCOMING_EVENTS = [
  { id: 'evt-1', type: 'birthday', name: 'Priya Sharma', date: 'Aug 14', detail: 'Turns 29' },
  { id: 'evt-2', type: 'anniversary', name: 'Rohan Mehta', date: 'Aug 18', detail: '3 years at Nimbus' },
  { id: 'evt-3', type: 'joining', name: 'New hire — Engineering', date: 'Aug 21', detail: 'Starts onboarding' },
  { id: 'evt-4', type: 'birthday', name: 'Ananya Iyer', date: 'Aug 27', detail: 'Turns 34' },
];

export const DEMO_RECENT_ACTIVITY = [
  { id: 'act-1', type: 'added', text: 'A new employee record was created', when: '2 hours ago' },
  { id: 'act-2', type: 'updated', text: 'An employee profile was updated', when: 'Yesterday' },
  { id: 'act-3', type: 'leave', text: 'A leave request was approved', when: '2 days ago' },
  { id: 'act-4', type: 'deleted', text: 'An employee record was removed', when: '4 days ago' },
];
