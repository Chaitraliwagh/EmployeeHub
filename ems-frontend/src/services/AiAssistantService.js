import apiClient from './apiClient';

export const askAssistant = (question) => apiClient.post('/ai/ask', { question });