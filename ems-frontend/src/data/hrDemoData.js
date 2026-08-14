// ============================================================
// DEMO DATA — Attendance & Performance.
//
// Your backend has no Attendance or Performance-review tables, so
// there's nothing real to show here yet. Per-employee numbers below
// are deterministically generated from each employee's real id/name
// (so an employee's demo stats stay stable across reloads) but the
// underlying attendance/performance events themselves are not real.
//
// To make this real:
//   - Attendance: add an `AttendanceRecord` entity (employeeId, date,
//     status, checkIn/checkOut) + GET/POST /api/attendance endpoints.
//   - Performance: add a `PerformanceReview` entity (employeeId,
//     period, score, goals, tasksCompleted) + matching endpoints.
// ============================================================

import { seededInt, seededPick } from '../utils/seededRandom';

const ATTENDANCE_STATUSES = ['Present', 'Present', 'Present', 'Late', 'Absent', 'On Leave'];

export function getDemoAttendanceForEmployee(employee) {
  const seed = `att-${employee.id}`;
  const status = seededPick(seed, ATTENDANCE_STATUSES);
  const checkIn = status === 'Present' || status === 'Late'
    ? `${seededInt(seed + 'h', status === 'Late' ? 10 : 8, status === 'Late' ? 11 : 9)}:${String(seededInt(seed + 'm', 0, 59)).padStart(2, '0')} AM`
    : '—';
  return { status, checkIn };
}

export const WEEKLY_ATTENDANCE = [
  { day: 'Mon', present: 91, absent: 5, late: 4 },
  { day: 'Tue', present: 94, absent: 3, late: 3 },
  { day: 'Wed', present: 89, absent: 6, late: 5 },
  { day: 'Thu', present: 93, absent: 4, late: 3 },
  { day: 'Fri', present: 86, absent: 8, late: 6 },
];

export function buildMonthlyAttendanceTrend(months = 6) {
  const now = new Date();
  const series = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString(undefined, { month: 'short' });
    series.push({ label, percentage: seededInt(`month-${label}-${d.getFullYear()}`, 84, 97) });
  }
  return series;
}

export function getDemoPerformanceForEmployee(employee) {
  const seed = `perf-${employee.id}`;
  return {
    score: seededInt(seed + 's', 62, 98),
    attendance: seededInt(seed + 'a', 78, 99),
    tasksCompleted: seededInt(seed + 't', 12, 64),
    goalsCompleted: seededInt(seed + 'g', 1, 6),
    goalsTotal: 6,
  };
}
