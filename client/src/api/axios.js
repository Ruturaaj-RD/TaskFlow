
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;
let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token;
}

// This function identifies certain authentication endpoints that should be excluded from the CSRF header attachment.
function isAuthEndpoint(url = "") {
  const path = url.split("?")[0];

  return /\/auth\/(login|register|refresh|logout)$/.test(path);
}

// Attach CSRF token to requests that modify data.
api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();

  const requiresCsrf = ["post", "put", "patch", "delete"].includes(method);

  if (requiresCsrf && csrfToken && !isAuthEndpoint(config.url)) {
    config.headers["X-CSRF-Token"] = csrfToken;
  }

  return config;
});

// Automatically refresh expired access tokens.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Authentication endpoints such as login, register, refresh and logout are excluded from automatic refresh retries.
    if (isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = api
          .post("/auth/refresh")
          .catch((refreshError) => {
            if (
              refreshError.response?.status === 401 &&
              typeof window !== "undefined"
            ) {
              window.dispatchEvent(new Event("auth:session-expired"));
            }

            throw refreshError;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
