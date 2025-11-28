import axios from 'axios';
import keycloak from '../auth/Keycloak';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the token
api.interceptors.request.use(
    async (config) => {
        if (keycloak.token) {
            try {
                // Update token if it's expired
                await keycloak.updateToken(30);
                config.headers.Authorization = `Bearer ${keycloak.token}`;
            } catch (error) {
                console.error('Failed to refresh token', error);
                keycloak.login();
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const whiteboardService = {
    getAll: () => api.get('/whiteboards'),
    getOne: (id: string) => api.get(`/whiteboards/${id}`),
    create: (name: string) => api.post('/whiteboards', { name }),
    save: (id: string, data: any) => api.put(`/whiteboards/${id}`, { data }),
    delete: (id: string) => api.delete(`/whiteboards/${id}`),
};

export default api;
