import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../config/env';

export const TOKEN_KEY = 'claimease_jwt_token';
export const USER_KEY = 'claimease_user_profile';

let authFailureCallback = null;
export function setAuthFailureCallback(cb) {
  authFailureCallback = cb;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // SecureStore unavailable on web fallback
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
      } catch {
        // ignore
      }
      if (authFailureCallback) authFailureCallback();
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err) {
  if (!err) return 'Something went wrong.';
  if (!err.response) {
    if (err.code === 'ECONNABORTED') return 'Request timed out. Please check your internet connection.';
    return 'Cannot connect to ClaimEase server. Please check your internet connection.';
  }
  const data = err.response.data;
  if (data?.validationErrors && typeof data.validationErrors === 'object') {
    return Object.entries(data.validationErrors)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
  }
  return data?.message || data?.error || `Server error (HTTP ${err.response.status})`;
}

export default api;
