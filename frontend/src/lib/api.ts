import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
});

// Helper for socket URL
export const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default api;
