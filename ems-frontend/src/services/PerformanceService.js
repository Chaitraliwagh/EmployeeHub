import apiClient from "./apiClient";

const PERFORMANCE_PATH = "/performance";

export function listPerformance() {
  return apiClient.get(PERFORMANCE_PATH).then((res) => res.data);
}

export function upsertPerformance(employeeId, review) {
  return apiClient.put(`${PERFORMANCE_PATH}/${employeeId}`, review).then((res) => res.data);
}