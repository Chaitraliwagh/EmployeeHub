import apiClient from './apiClient';

export const listCompanies = () => apiClient.get('/companies');
export const updateCompanyStatus = (id, status) => apiClient.patch(`/companies/${id}/status`, { status });
export const getMyCompany = () => apiClient.get('/companies/me');