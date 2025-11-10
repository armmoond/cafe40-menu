import { AxiosHeaders } from "axios";
import axios from "axios";

const ACCESS_KEY = "cafe_admin_access";
const REFRESH_KEY = "cafe_admin_refresh";

export const tokenStore = {
  get access(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },
  set access(value: string | null) {
    if (value) {
      localStorage.setItem(ACCESS_KEY, value);
    } else {
      localStorage.removeItem(ACCESS_KEY);
    }
  },
  get refresh(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
  set refresh(value: string | null) {
    if (value) {
      localStorage.setItem(REFRESH_KEY, value);
    } else {
      localStorage.removeItem(REFRESH_KEY);
    }
  },
  clear() {
    this.access = null;
    this.refresh = null;
  },
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? "http://localhost:8000/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.access;
  if (token) {
    let headers = config.headers ?? new AxiosHeaders();
    if (headers instanceof AxiosHeaders) {
      headers.set("Authorization", `Bearer ${token}`);
    } else {
      (headers as Record<string, unknown>)["Authorization"] = `Bearer ${token}`;
    }
    config.headers = headers;
  }
  return config;
});
