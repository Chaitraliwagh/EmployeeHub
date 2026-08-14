import apiClient from "./apiClient";

const LEAVE_PATH = "/leave-requests";

function daysBetween(start, end) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(ms / 86400000) + 1;
}

export function listLeaveRequests() {
  return apiClient
    .get(LEAVE_PATH)
    .then((res) => res.data.map((r) => ({ ...r, days: daysBetween(r.startDate, r.endDate) })));
}

export function createLeaveRequest(leave) {
  return apiClient.post(LEAVE_PATH, leave).then((res) => res.data);
}

export function setLeaveStatus(id, status) {
  return apiClient.patch(`${LEAVE_PATH}/${id}`, { status }).then((res) => res.data);
}
// ems-frontend/src/services/LeaveService.js
// Add:
export function listMyLeaveRequests() {
  return apiClient
    .get(`${LEAVE_PATH}/mine`)
    .then((res) => res.data.map((r) => ({ ...r, days: daysBetween(r.startDate, r.endDate) })));
}
