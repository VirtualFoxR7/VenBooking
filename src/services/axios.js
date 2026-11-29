// Resumen: Configura la instancia de Axios con baseURL configurable, inyección automática del JWT desde SecureStore y limpieza de sesión ante respuestas 401.
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:3000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync("userToken");
    if (token && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthRoute = url.includes("/users/signin") || url.includes("/users/check-email");

    if (status === 401 && !isAuthRoute) {
      await SecureStore.deleteItemAsync("userToken");
      await SecureStore.deleteItemAsync("userSession");
      router.replace("/");
    }

    return Promise.reject(error);
  }
);

export default api;