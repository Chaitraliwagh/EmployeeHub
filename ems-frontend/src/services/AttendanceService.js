import apiClient from "./apiClient";

const ATTENDANCE_PATH = "/attendance";

export function getTodayAttendance() {
  return apiClient.get(ATTENDANCE_PATH).then((res) => res.data);
}

export function markAttendance(record) {
  return apiClient.post(ATTENDANCE_PATH, record).then((res) => res.data);
}

export function getWeeklySummary() {
  return apiClient
    .get(`${ATTENDANCE_PATH}/weekly-summary`)
    .then((res) => res.data);
}

export function getMonthlyTrend(months = 6) {
  return apiClient
    .get(`${ATTENDANCE_PATH}/monthly-trend`, { params: { months } })
    .then((res) => res.data);
}

export function getMyAttendanceSummary() {
  return apiClient
    .get(`${ATTENDANCE_PATH}/me`)
    .then((res) => res.data);
}