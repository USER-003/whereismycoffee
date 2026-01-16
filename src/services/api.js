/**
 * Configuración de API con Axios
 */

import axios from 'axios';

// Detectar si estamos en Tauri (producción empaquetada)
const isTauri = window.__TAURI__ !== undefined;

// En Tauri usamos la URL completa, en desarrollo usamos el proxy de Vite
const baseURL = import.meta.env.VITE_API_URL || (isTauri ? 'http://localhost:3001/api' : '/api');

// Crear instancia de Axios
const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Si el token expiró, redirigir a login
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// =====================================================
// Servicios de Autenticación
// =====================================================

export const authService = {
    async login(username, password) {
        const response = await api.post('/auth/login', { username, password });
        return response.data;
    },

    async verify() {
        const response = await api.get('/auth/verify');
        return response.data;
    }
};

// =====================================================
// Servicios de Clientes
// =====================================================

export const clientService = {
    async getAll(filters = {}) {
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.search) params.append('search', filters.search);
        if (filters.supportStatus) params.append('supportStatus', filters.supportStatus);
        if (filters.department) params.append('department', filters.department);

        const response = await api.get(`/clients?${params.toString()}`);
        return response.data;
    },

    async getById(id) {
        const response = await api.get(`/clients/${id}`);
        return response.data;
    },

    async create(data) {
        const response = await api.post('/clients', data);
        return response.data;
    },

    async update(id, data) {
        const response = await api.put(`/clients/${id}`, data);
        return response.data;
    },

    async delete(id) {
        const response = await api.delete(`/clients/${id}`);
        return response.data;
    },

    async getStats() {
        const response = await api.get('/clients/stats');
        return response.data;
    }
};

// =====================================================
// Servicios de Visitas
// =====================================================

export const visitService = {
    async getByClient(clientId) {
        const response = await api.get(`/clients/${clientId}/visits`);
        return response.data;
    },

    async create(data) {
        const response = await api.post('/visits', data);
        return response.data;
    },

    async update(id, data) {
        const response = await api.put(`/visits/${id}`, data);
        return response.data;
    },

    async delete(id) {
        const response = await api.delete(`/visits/${id}`);
        return response.data;
    },

    async toggle(id) {
        const response = await api.patch(`/visits/${id}/toggle`);
        return response.data;
    },

    async getPending(limit = 10) {
        const response = await api.get(`/visits/pending?limit=${limit}`);
        return response.data;
    }
};

// =====================================================
// Servicios de Soporte
// =====================================================

export const supportService = {
    async getByClient(clientId) {
        const response = await api.get(`/clients/${clientId}/support`);
        return response.data;
    },

    async create(data) {
        const response = await api.post('/support', data);
        return response.data;
    },

    async update(id, data) {
        const response = await api.put(`/support/${id}`, data);
        return response.data;
    },

    async delete(id) {
        const response = await api.delete(`/support/${id}`);
        return response.data;
    },

    async renew(clientId, data = {}) {
        const response = await api.post(`/clients/${clientId}/support/renew`, data);
        return response.data;
    },

    async getExpiring() {
        const response = await api.get('/support/expiring');
        return response.data;
    }
};

// =====================================================
// Servicios de Cobros (Servicios Adicionales)
// =====================================================

export const chargesService = {
    async getByClient(clientId) {
        const response = await api.get(`/clients/${clientId}/charges`);
        return response.data;
    },

    async create(data) {
        const response = await api.post('/charges', data);
        return response.data;
    },

    async update(id, data) {
        const response = await api.put(`/charges/${id}`, data);
        return response.data;
    },

    async delete(id) {
        const response = await api.delete(`/charges/${id}`);
        return response.data;
    },

    async togglePaid(id) {
        const response = await api.patch(`/charges/${id}/toggle`);
        return response.data;
    },

    async getPending() {
        const response = await api.get('/charges/pending');
        return response.data;
    }
};

// =====================================================
// Servicios de Credenciales
// =====================================================

export const credentialsService = {
    async getByClient(clientId) {
        const response = await api.get(`/clients/${clientId}/credentials`);
        return response.data;
    },

    async save(clientId, data) {
        const response = await api.put(`/clients/${clientId}/credentials`, data);
        return response.data;
    },

    async delete(clientId) {
        const response = await api.delete(`/clients/${clientId}/credentials`);
        return response.data;
    }
};

// =====================================================
// Servicios de Configuración
// =====================================================

export const settingsService = {
    async getAll() {
        const response = await api.get('/settings');
        return response.data;
    },

    async update(data) {
        const response = await api.put('/settings', data);
        return response.data;
    },

    async getTaxRate() {
        const response = await api.get('/settings/tax-rate');
        return response.data;
    }
};

// =====================================================
// Servicios de Dashboard
// =====================================================

export const dashboardService = {
    async getFinancialSummary(filters = {}) {
        const params = new URLSearchParams();
        if (filters.department) params.append('department', filters.department);
        if (filters.from) params.append('from', filters.from);
        if (filters.to) params.append('to', filters.to);
        const response = await api.get(`/dashboard/financial?${params.toString()}`);
        return response.data;
    },

    async getStats() {
        const response = await api.get('/dashboard/stats');
        return response.data;
    }
};

export default api;





