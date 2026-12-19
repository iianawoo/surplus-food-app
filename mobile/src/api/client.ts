import axios from 'axios';
import { API_URL } from '@/config';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export function errorMessage(e: unknown, fallback = { noConnection: 'No connection to server', somethingWrong: 'Something went wrong' }): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return fallback.noConnection;
    const data = e.response.data as { message?: string } | undefined;
    return data?.message ?? `Error ${e.response.status}`;
  }
  return fallback.somethingWrong;
}

export function photoUrl(path: string | null) {
  return path ? `${API_URL}${path}` : null;
}
