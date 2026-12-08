
import axios from "axios";
import { clearAuthSession } from "../features/auth/session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Attach JWT token to requests when available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("saraha_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// These endpoints return 401 for invalid credentials/reset tokens rather than
// an expired session, so they must not trigger a logout redirect.
const AUTH_FLOW_ENDPOINTS = [
  "/auth/login",
  "/auth/googleLogin",
  "/auth/register",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/verify-reset-otp",
  "/auth/reset-password",
];

let isRedirectingToLogin = false;

const redirectToLoginOnce = () => {
  if (isRedirectingToLogin || window.location.pathname === "/login") {
    return;
  }

  isRedirectingToLogin = true;
  window.location.replace("/login");
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || "";

    const isAuthFlowRequest = AUTH_FLOW_ENDPOINTS.some((endpoint) =>
      url.includes(endpoint)
    );

    // A request sent with an older token can finish after the token was
    // rotated (for example after a password change). Ignore that stale 401 so
    // it cannot clear the newly issued session.
    const headers = error.config?.headers;
    const authHeader =
      typeof headers?.get === "function"
        ? headers.get("Authorization")
        : headers?.Authorization;
    const requestToken =
      typeof authHeader === "string"
        ? authHeader.replace(/^Bearer\s+/i, "")
        : undefined;
    const currentToken = localStorage.getItem("saraha_token");
    const isStaleRequest =
      !!requestToken && !!currentToken && requestToken !== currentToken;

    if (status === 401 && !isAuthFlowRequest && !isStaleRequest) {
      clearAuthSession();
      redirectToLoginOnce();
    }

    return Promise.reject(error);
  }
);

export default api;
