import apiClient from "./apiClient";

const EMPLOYEES_PATH = "/employees";
export const createInvite = (employeeId) => apiClient.post(`${EMPLOYEES_PATH}/${employeeId}/invite`);
export const previewInvite = (token) => apiClient.get(`${EMPLOYEES_PATH}/invitations/${token}`);
export const listEmployees = () => apiClient.get(EMPLOYEES_PATH);
export const createEmployee = (employee) => apiClient.post(EMPLOYEES_PATH, employee);
export const getEmployeeById = (employeeId) => apiClient.get(`${EMPLOYEES_PATH}/${employeeId}`);
export const updateEmployee = (employeeId, employee) => apiClient.put(`${EMPLOYEES_PATH}/${employeeId}`, employee);
export const deleteEmployee = (employeeId) => apiClient.delete(`${EMPLOYEES_PATH}/${employeeId}`);
// ems-frontend/src/services/EmployeeService.js
// Add:
export function getMyEmployee() {
  return apiClient.get('/employees/me');
}
export const uploadEmployeeAvatar = (employeeId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post(`${EMPLOYEES_PATH}/${employeeId}/avatar`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};