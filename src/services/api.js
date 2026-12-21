import axios from 'axios'

/**
 * Backend-ready Axios API client for future Node.js + Express + MySQL integration.
 * Currently, the dashboard persists state in LocalStorage via AppContext, and can
 * seamlessly switch to REST endpoints by toggling `VITE_USE_API=true`.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('shailley_auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err?.response?.data || err.message)
)

export const studioApi = {
  leads: {
    list: () => api.get('/leads'),
    create: (payload) => api.post('/leads', payload),
    update: (id, payload) => api.put(`/leads/${id}`, payload),
    remove: (id) => api.delete(`/leads/${id}`),
  },
  clients: {
    list: () => api.get('/clients'),
    create: (payload) => api.post('/clients', payload),
    update: (id, payload) => api.put(`/clients/${id}`, payload),
    remove: (id) => api.delete(`/clients/${id}`),
  },
  projects: {
    list: () => api.get('/projects'),
    create: (payload) => api.post('/projects', payload),
    update: (id, payload) => api.put(`/projects/${id}`, payload),
    remove: (id) => api.delete(`/projects/${id}`),
  },
  tasks: {
    list: () => api.get('/tasks'),
    create: (payload) => api.post('/tasks', payload),
    update: (id, payload) => api.put(`/tasks/${id}`, payload),
    remove: (id) => api.delete(`/tasks/${id}`),
  },
  team: {
    list: () => api.get('/team'),
    create: (payload) => api.post('/team', payload),
    update: (id, payload) => api.put(`/team/${id}`, payload),
    remove: (id) => api.delete(`/team/${id}`),
  },
  invoices: {
    list: () => api.get('/invoices'),
    create: (payload) => api.post('/invoices', payload),
    update: (id, payload) => api.put(`/invoices/${id}`, payload),
    remove: (id) => api.delete(`/invoices/${id}`),
  },
  expenses: {
    list: () => api.get('/expenses'),
    create: (payload) => api.post('/expenses', payload),
    update: (id, payload) => api.put(`/expenses/${id}`, payload),
    remove: (id) => api.delete(`/expenses/${id}`),
  },
  services: {
    list: () => api.get('/services'),
    create: (payload) => api.post('/services', payload),
    update: (id, payload) => api.put(`/services/${id}`, payload),
    remove: (id) => api.delete(`/services/${id}`),
  },
}

export default api
