import apiClient from "./apiClient";

export function login(username, password) {
  return apiClient.post("/auth/login", { username, password }).then((res) => res.data);
}

export function register({ username, password, invitationToken }) {
  return apiClient.post("/auth/register", { username, password, invitationToken }).then((res) => res.data);
}
export function registerHr(payload) {
  return apiClient.post("/auth/register-hr", payload).then((res) => res.data);
}