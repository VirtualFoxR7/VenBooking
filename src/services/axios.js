// Resumen: Configura la instancia de Axios hacia https://venbackend.onrender.com/api con timeout de 25s e interceptores de JWT.
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";

const api = axios.create({
  baseURL: "https://venbackend.onrender.com/api",
  timeout: 25000,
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