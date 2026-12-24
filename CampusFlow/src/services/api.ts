
import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { clearStoredSession, getStoredToken } from './sessionStorage';


function resolveBaseUrl(): string {
  if (Platform.OS === 'web') return 'http://localhost:5000/api';

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.replace(/^[a-z]+:\/\//i, '').split(':')[0];
  if (host) {
    if (Platform.OS === 'android' && (host === 'localhost' || host === '127.0.0.1')) {
      return 'http://10.0.2.2:5000/api';
    }
    return `http://${host}:5000/api`;
  }

  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  return 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveBaseUrl();


const api = axios.create({ // [CRUD/API]: Axios client untuk request ke MySQL.
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { // [CRUD/API]: Header standar API.
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let unauthorizedHandler: (() => void) | null = null; // [STATE]: handler session expired.

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

api.interceptors.request.use(async (config) => { // [AUTH]: Interceptor untuk menyisipkan JWT ke setiap request.
  const token = await getStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // [AUTH]: Set JWT di header.
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url ?? '';
      const isCredentialRequest = url.startsWith('/auth/login') || url.startsWith('/auth/register');

      if (status === 401 && !isCredentialRequest) {
        await clearStoredSession();
        unauthorizedHandler?.();
      }
    }

    return Promise.reject(error);
  }
);


export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (responseData && typeof responseData === 'object' && 'message' in responseData) {
      const message = (responseData as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim()) return message;
    }

    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please check your connection and try again.';
    }

    if (!error.response) {
      return `Unable to reach the CampusFlow server (${API_BASE_URL}). Check that the backend and MySQL are running.`;
    }
  }

  return fallback;
}

export default api;

