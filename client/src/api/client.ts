import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    withCredentials: true, // Important for sending/receiving cookies
});

// Interceptor to handle 401 errors and trigger refresh token
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                // Try to refresh token
                await axios.post(`${apiClient.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });
                // If successful, retry original request
                return apiClient(originalRequest);
            } catch (refreshError) {
                // If refresh fails, log user out
                useAuthStore.getState().logout();
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;
