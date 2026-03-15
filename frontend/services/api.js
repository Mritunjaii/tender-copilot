import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

// ── Auth (JWT) ─────────────────────────────────────────────────────
export const authRegister = (data)  => API.post('/auth/register', data);
export const authLogin    = (data)  => API.post('/auth/login', data);
export const authGetMe    = ()      => API.get('/auth/me');

// ── User / Company Profile ─────────────────────────────────────────────────
export const createUser      = (data)       => API.post('/users', data);
export const getAllUsers      = ()           => API.get('/users');
export const getUserById      = (id)         => API.get(`/users/${id}`);
export const updateUser       = (id, data)   => API.put(`/users/${id}`, data);
export const verifyUserGST    = (id)         => API.post(`/users/${id}/verify-gst`);

// ── Tenders ────────────────────────────────────────────────────────────────
export const getAllTenders          = (params)  => API.get('/tenders', { params });
export const getPublicTenders       = (params)  => API.get('/tenders/public', { params });
export const getRecommendedTenders  = ()        => API.get('/tenders/recommended');
export const getTenderById          = (id)      => API.get(`/tenders/${id}`);
export const createTender           = (data)    => API.post('/tenders', data);
export const seedTenders            = ()        => API.post('/tenders/seed');
export const checkTenderFit         = (id)      => API.get(`/tenders/${id}/check-fit`);


// ── Evaluation ─────────────────────────────────────────────────────────────
export const evaluateTender    = (data)       => API.post('/evaluate-tender', data);
export const getAllEvaluations  = ()           => API.get('/evaluations');

export default API;
