import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const API_URL = `${API_BASE_URL}/api`;

export const apiPath = (path = '') => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return normalizedPath.startsWith('/api')
    ? `${API_BASE_URL}${normalizedPath}`
    : `${API_URL}${normalizedPath}`;
};

export const assetUrl = (path) => {
  if (!path || typeof path !== 'string') return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;

  const normalizedPath = path.replace(/\\/g, '/').replace(/^\/+/, '');
  return `${API_BASE_URL}/${normalizedPath}`;
};

export const stripApiBase = (url) => {
  if (!url || typeof url !== 'string') return url;
  return url
    .replace(`${API_BASE_URL}/`, '')
    .replace('http://localhost:5000/', '');
};

axios.defaults.baseURL = API_BASE_URL;

export default axios;
