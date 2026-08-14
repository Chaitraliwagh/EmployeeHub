import apiClient from "./apiClient";

const DEPARTMENTS_PATH = "/departments";

export const listDepartments = () => apiClient.get(DEPARTMENTS_PATH);
export const createDepartment = (department) => apiClient.post(DEPARTMENTS_PATH, department);
export const updateDepartment = (id, department) => apiClient.put(`${DEPARTMENTS_PATH}/${id}`, department);
export const deleteDepartment = (id) => apiClient.delete(`${DEPARTMENTS_PATH}/${id}`);