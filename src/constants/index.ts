export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/";

export const APP_NAME = "MyApp";

export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
} as const;
