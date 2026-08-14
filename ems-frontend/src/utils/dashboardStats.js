import { DEPARTMENTS, STATUS_OPTIONS } from '../constants/employeeOptions';

const MONTH_LABEL = (d) => d.toLocaleDateString(undefined, { month: 'short' });

/**
 * Buckets employees by the month their `joiningDate` falls in, for the
 * last `months` calendar months (including the current one). Employees
 * with no joiningDate are excluded — this is real, derived data, not a
 * mock. Returns cumulative headcount so the line reads as "growth".
 */
export function buildGrowthSeries(employees, months = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ year: d.getFullYear(), month: d.getMonth(), label: MONTH_LABEL(d), newHires: 0 });
  }

  const withDates = employees.filter((e) => e.joiningDate);
  const earliestBucket = buckets[0];
  // Employees who joined before the visible window still count toward
  // the starting headcount, so the line doesn't start at a fake zero.
  let baseline = 0;

  withDates.forEach((emp) => {
    const d = new Date(emp.joiningDate);
    if (Number.isNaN(d.getTime())) return;
    const bucket = buckets.find((b) => b.year === d.getFullYear() && b.month === d.getMonth());
    if (bucket) {
      bucket.newHires += 1;
    } else if (d.getFullYear() < earliestBucket.year || (d.getFullYear() === earliestBucket.year && d.getMonth() < earliestBucket.month)) {
      baseline += 1;
    }
  });

  // Employees with no joiningDate at all still exist — fold them into
  // the starting baseline so totals reconcile with the real headcount.
  baseline += employees.length - withDates.length;

  let running = baseline;
  return buckets.map((b) => {
    running += b.newHires;
    return { label: b.label, total: running, newHires: b.newHires };
  });
}

export function buildDepartmentDistribution(employees) {
  const counts = {};
  employees.forEach((e) => {
    const dept = e.department || 'Unassigned';
    counts[dept] = (counts[dept] || 0) + 1;
  });
  // Keep a stable, familiar department order when present, then anything else.
  const known = DEPARTMENTS.filter((d) => counts[d]);
  const rest = Object.keys(counts).filter((d) => !DEPARTMENTS.includes(d));
  const ordered = [...known, ...rest];
  return ordered.map((label) => ({ label, value: counts[label] }));
}

export function buildStatusBreakdown(employees) {
  const counts = { ACTIVE: 0, INACTIVE: 0, ON_LEAVE: 0 };
  employees.forEach((e) => {
    const status = e.status && counts[e.status] !== undefined ? e.status : 'ACTIVE';
    counts[status] += 1;
  });
  return STATUS_OPTIONS.map((opt) => ({ label: opt.label, value: counts[opt.value], tone: opt.tone }));
}
