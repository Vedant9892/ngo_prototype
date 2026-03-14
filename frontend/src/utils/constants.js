// In production with separate deployments, VITE_API_URL must be set to your backend URL (e.g. https://xxx.vercel.app/api)
// API Base URL Configuration
const isDev = import.meta.env.DEV;

// Priority:
// 1. Use VITE_API_URL if defined (production Vercel)
// 2. Use localhost in development
// 3. Fallback to production backend URL

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isDev
    ? "http://localhost:5000/api"
    : "https://ngo-dmce-ybfc.vercel.app/api");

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