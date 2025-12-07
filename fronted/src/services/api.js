import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('firebaseToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('firebaseToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// User API
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  getBalances: () => api.get('/users/balances'),
};

// Group API
export const groupAPI = {
  createGroup: (data) => api.post('/groups', data),
  getGroups: () => api.get('/groups'),
  addMember: (groupId, email) => api.post(`/groups/${groupId}/members`, { email }),
  removeMember: (groupId, userId) => api.delete(`/groups/${groupId}/members/${userId}`),
  getGroupMembers: (groupId) => api.get(`/groups/${groupId}/members`),
};

// Expense API
export const expenseAPI = {
  createExpense: (data) => api.post('/expenses', data),
  getExpenses: (groupId) => api.get('/expenses', { params: { groupId } }),
  updateExpense: (expenseId, data) => api.put(`/expenses/${expenseId}`, data),
  deleteExpense: (expenseId) => api.delete(`/expenses/${expenseId}`),
};

// Balance API
export const balanceAPI = {
  getUserBalances: (groupId) => api.get('/balances', { params: { groupId } }),
  getGroupBalances: (groupId) => api.get(`/balances/group/${groupId}`),
  simplifyDebts: (groupId) => api.get('/balances/simplify', { params: { groupId } }),
};

// Settlement API
export const settlementAPI = {
  createSettlement: (data) => api.post('/settlements', data),
  getSettlementHistory: (groupId) => api.get('/settlements', { params: { groupId } }),
};

export default api;