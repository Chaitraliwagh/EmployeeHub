import apiClient from "./apiClient";

export function login(username, password) {
  return apiClient.post("/auth/login", { username, password }).then((res) => res.data);
}

export function register({ username, password, role, employeeId }) {
  return apiClient.post("/auth/register", { username, password, role, employeeId }).then((res) => res.data);
}