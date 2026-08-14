# Backend Changes Needed

This frontend (Nimbus HR) was built on top of an existing Spring Boot +
MySQL backend that was originally scoped for basic employee CRUD. To
avoid faking functionality, every feature below that isn't backed by a
real endpoint is either clearly labeled "Demo data" in the UI or stored
locally in the browser (`localStorage`) rather than pretending to be
persisted server-side.

This doc consolidates what's needed to make each of those features real.
Nothing here is required for the app to run — it's a reference for when
you're ready to wire the backend up.

---

## 1. Employee — confirm/add missing endpoints

Your original backend (from the Java Guides tutorial) is confirmed to have:

```
GET  /api/employees
POST /api/employees
```

The frontend also calls the following, which are wired up and will work
the moment your backend exposes them (until then, the UI shows a toast
error instead of failing silently):

```
GET    /api/employees/{id}
PUT    /api/employees/{id}
DELETE /api/employees/{id}
```

**Action:** confirm `EmployeeController` has `@GetMapping("/{id}")`,
`@PutMapping("/{id}")`, and `@DeleteMapping("/{id}")` methods, and that
`EmployeeRepository`/`EmployeeService` support find-by-id, save (update),
and delete.

### Fields used by the frontend but not confirmed in your entity

| Field | Used for | Entity change needed |
|---|---|---|
| `status` | Active/Inactive/On Leave badges, dashboard breakdown | Add `status` (enum or string) to `Employee` entity + DTO |
| `phoneNumber` | Contact column, profile page | Confirm this exists on `Employee` |
| `salary` | Salary report, profile | Confirm this exists on `Employee` |
| `joiningDate` | Growth chart, sorting, reports | Confirm this exists on `Employee` |
| `address` | Profile → Personal Information | Not present — add `address` (String) |
| `dateOfBirth` | Profile → Personal Information, upcoming birthdays | Not present — add `dateOfBirth` (LocalDate) |
| `manager` | Profile → Job Information | Not present — add `managerId` (FK to `Employee`) or `managerName` (String) |
| `profileImageUrl` | Avatar upload (Add/Edit Employee form) | Not present — add if you implement file upload; otherwise the UI falls back to initials, which is fine |

---

## 2. Departments

Currently stored in `localStorage` (see `src/services/DepartmentService.js`),
seeded from the department names used in the Add/Edit Employee form.
Employee counts shown on each card **are real** — computed from your
actual employee list, matched by department name string.

**To make it real:**
1. Add a `Department` JPA entity: `id`, `name`, `description`, `managerName`.
2. Add a MySQL table/migration for it.
3. Add a `DepartmentController`:
   ```
   GET    /api/departments
   POST   /api/departments
   PUT    /api/departments/{id}
   DELETE /api/departments/{id}
   ```
4. Optional but recommended: add a `departmentId` FK on `Employee` so
   department membership is relational instead of a matched string —
   this avoids silent mismatches if a department is renamed.
5. Swap the functions in `DepartmentService.js` for `axios` calls — the
   page component doesn't need to change shape, just the data source.

---

## 3. Leave Management

Currently stored in `localStorage` (see `src/services/LeaveService.js`),
seeded with 5 example requests (not tied to your real employees).
Approve/Reject actions work and persist locally.

**To make it real:**
1. Add a `LeaveRequest` entity: `id`, `employeeId` (FK), `leaveType`,
   `startDate`, `endDate`, `reason`, `status` (PENDING/APPROVED/REJECTED).
2. Add a `LeaveController`:
   ```
   GET   /api/leave-requests
   POST  /api/leave-requests
   PATCH /api/leave-requests/{id}   (for approve/reject)
   ```
3. Swap `LeaveService.js` functions for `axios` calls.

---

## 4. Attendance

Entirely demo data (see `src/data/hrDemoData.js`) — per-employee status
is deterministically generated from each employee's real `id` (so it's
stable across reloads) but doesn't reflect anything actually recorded.
Weekly/monthly trend charts use static illustrative numbers.

**To make it real:**
1. Add an `AttendanceRecord` entity: `id`, `employeeId` (FK), `date`,
   `status` (PRESENT/ABSENT/LATE/ON_LEAVE), `checkInTime`, `checkOutTime`.
2. Add an `AttendanceController`:
   ```
   GET  /api/attendance?date=YYYY-MM-DD
   GET  /api/attendance/employee/{id}
   POST /api/attendance
   ```
3. Replace `getDemoAttendanceForEmployee`/`WEEKLY_ATTENDANCE`/
   `buildMonthlyAttendanceTrend` in `AttendanceComponent.jsx` with real
   API calls, aggregated server-side or client-side from the raw records.

---

## 5. Performance

Entirely demo data, same deterministic-per-employee approach as
Attendance (see `src/data/hrDemoData.js`).

**To make it real:**
1. Add a `PerformanceReview` entity: `id`, `employeeId` (FK), `period`,
   `score`, `attendancePct`, `tasksCompleted`, `goalsCompleted`, `goalsTotal`.
2. Add a `PerformanceController`:
   ```
   GET  /api/performance
   POST /api/performance
   ```
3. Replace `getDemoPerformanceForEmployee` in `PerformanceComponent.jsx`
   with a real API call.

---

## 6. Notifications

Currently stored in `localStorage` (see `src/services/NotificationService.js`),
seeded with 5 example notifications. Mark-as-read/mark-all/clear all work
and persist locally, but nothing on the backend actually generates these
events.

**To make it real:**
1. Emit a domain event (or write an audit/notification row) whenever an
   `Employee` is created/updated/deleted, or a `LeaveRequest` status
   changes.
2. Add a `Notification` entity: `id`, `userId`, `type`, `title`,
   `message`, `read`, `createdAt`.
3. Add a `NotificationController`:
   ```
   GET   /api/notifications
   PATCH /api/notifications/{id}/read
   PATCH /api/notifications/read-all
   DELETE /api/notifications
   ```
4. For real-time updates (optional), consider Server-Sent Events or a
   WebSocket endpoint instead of polling.

---

## 7. Reports

Employee, Department, and Salary reports already export **real data**
pulled live from your employee API via client-side CSV generation — no
backend change needed for those.

The Attendance report depends on the demo Attendance data above, so it
inherits that same caveat.

If you want server-generated PDF/Excel exports instead of client-side
CSV, that would require a new endpoint (e.g. `GET /api/reports/employees?format=pdf`)
using a library like Apache POI (Excel) or a PDF renderer on the backend.

---

## Summary table

| Feature | Data source today | Needs backend? |
|---|---|---|
| Employee list/add/edit/delete | Real API (edit/delete unconfirmed) | Confirm 3 endpoints exist |
| Dashboard charts (growth, dept, status) | Real, derived from employee API | No — already real |
| Departments | `localStorage` | Yes — new entity + 4 endpoints |
| Leave Management | `localStorage`, demo seed | Yes — new entity + 3 endpoints |
| Attendance | Demo data | Yes — new entity + endpoints |
| Performance | Demo data | Yes — new entity + endpoints |
| Notifications | `localStorage`, demo seed | Yes — new entity + event emission |
| Reports (Employee/Dept/Salary) | Real, client-side CSV | No — already real |
| Reports (Attendance) | Demo data | Inherits Attendance's needs |
