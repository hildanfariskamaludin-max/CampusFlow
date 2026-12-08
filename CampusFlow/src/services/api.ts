import axios from 'axios';

/**
 * Shared Axios instance for all CampusFlow REST API requests.
 * No requests are made at this stage.
 *
 * Set EXPO_PUBLIC_API_URL in CampusFlow/.env to point the app at the backend.
 */
const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export default api;
