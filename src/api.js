import axios from 'axios';
import { API_URL } from './config';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });
export const setToken = (t) => { api.defaults.headers.common.Authorization = t ? `Bearer ${t}` : undefined; };
export const errMsg = (e) => e.response?.data?.message || e.message;
export default api;
