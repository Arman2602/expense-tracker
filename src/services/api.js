
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || "";

        const isAuthRequest =
            url.includes("/auth/login") ||
            url.includes("/auth/signup");

        if (status === 401 && !isAuthRequest) {
            window.dispatchEvent(
                new Event("auth:session-expired")
            );
        }

        return Promise.reject(error);
    }
);

export default api;
