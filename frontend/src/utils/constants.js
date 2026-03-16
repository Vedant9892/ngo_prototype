// In production with separate deployments, set VITE_API_URL to backend URL
// (e.g. https://your-backend.vercel.app or https://your-backend.vercel.app/api)
const isDev = import.meta.env.DEV;

const normalizeApiBaseUrl = (value) => {
  if (!value) return '';
  const trimmed = value.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

// Priority:
// 1. Use VITE_API_URL if defined (production Vercel)
// 2. Use /api in development (handled by Vite proxy)
// 3. Use /api in production if frontend and backend are deployed together

export const API_BASE_URL =
  normalizeApiBaseUrl(import.meta.env.VITE_API_URL) ||
  (isDev
    ? "/api"
    : "/api");

// Roles
export const ROLES = {
  VOLUNTEER: "volunteer",
  COORDINATOR: "coordinator",
  NGO: "ngo",
  ADMIN: "admin",
};

// Dashboard routing
export const getDashboardPath = (role) => {
  const map = {
    volunteer: "/dashboard/volunteer",
    coordinator: "/dashboard/coordinator",
    ngo: "/dashboard/ngo",
    admin: "/dashboard/admin",
  };
  return map[role] || "/dashboard/volunteer";
};