
import axios from "axios";
import { store } from "../app/store";
import {
  tokenUpdated,
  logoutSuccess,
} from "../features/auth/authSlice";

const api = axios.create({
  baseURL: "/api/v1",
});

const publicEndpoints = [
  "/auth/register/student/",
  "/auth/register/brand/",
  "/auth/login/",
  "/auth/refresh/",
  "/auth/verify-otp/",
  "/auth/resend-otp/",
  "/auth/forgot-password/",
  "/auth/reset-password/",
];

let refreshPromise = null;

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const url = config.url || "";

    const isPublicEndpoint = publicEndpoints.some(
      (endpoint) => url.endsWith(endpoint)
    );

    config.headers = config.headers || {};

    if (isPublicEndpoint) {
      delete config.headers.Authorization;
    } else {
      const accessToken = localStorage.getItem("access");

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      } else {
        delete config.headers.Authorization;
      }
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      (originalRequest.url || "").endsWith("/auth/login/") ||
      (originalRequest.url || "").endsWith("/auth/refresh/")
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refresh");

    if (!refreshToken) {
      store.dispatch(logoutSuccess());
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${api.defaults.baseURL}/auth/refresh/`,
            { refresh: refreshToken }
          )
          .then((response) => {
            const newAccess = response.data.access;
            const newRefresh = response.data.refresh;

            if (!newAccess || !newRefresh) {
              throw new Error("Refresh response is missing tokens.");
            }

            store.dispatch(
              tokenUpdated({
                access: newAccess,
                refresh: newRefresh,
              })
            );

            return newAccess;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      const refreshStatus = refreshError.response?.status;

      if (
        refreshStatus === 400 ||
        refreshStatus === 401 ||
        refreshStatus === 403
      ) {
        store.dispatch(logoutSuccess());
      }

      return Promise.reject(refreshError);
    }
  }
);

export default api;
