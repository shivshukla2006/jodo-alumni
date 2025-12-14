import axios from 'axios';

// Base API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log("API Base URL:", API_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ================================
// REQUEST INTERCEPTOR
// ================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ================================
// RESPONSE INTERCEPTOR
// ================================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized: Token missing, invalid, or expired.");
    }
    return Promise.reject(error);
  }
);

// ================================
// 🔹 AUTH API
// ================================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};



// ================================
//  MENTORSHIP API
// ================================
export const mentorshipAPI = {
  getAvailableMentors: (params) => api.get('/mentorships/mentors', { params }),
  requestMentorship: (data) => api.post('/mentorships/request', data),
  respondToMentorship: (data) => api.post('/mentorships/respond', data),
  getMentorships: (params) => api.get('/mentorships/my-mentorships', { params }),
  completeMentorship: (data) => api.post('/mentorships/complete', data),
};

// ================================
//  PAYMENT API
// ================================
export const paymentAPI = {
  createOrder: (data) => api.post('/payments/create-order', data),
  verifyPayment: (data) => api.post('/payments/verify', data),
  getPaymentHistory: (params) => api.get('/payments/history', { params }),
  getFundraisingStats: (params) => api.get('/payments/fundraising-stats', { params }),
};

// ================================
// GAMIFICATION API
// ================================
export const gamificationAPI = {
  getLeaderboard: (params) => api.get('/gamification/leaderboard', { params }),
  getAllBadges: () => api.get('/gamification/badges'),
  getUserBadges: () => api.get('/gamification/my-badges'),
  getAchievements: () => api.get('/gamification/achievements'),
};

// ================================
// JOB API
// ================================
export const jobAPI = {
  getJobReferrals: (params) => api.get('/jobs', { params }),
  createJobReferral: (data) => api.post('/jobs/create', data),
  applyForJob: (data) => api.post('/jobs/apply', data),
  getMyApplications: () => api.get('/jobs/my-applications'),
  updateApplicationStatus: (applicationId, data) =>
    api.put(`/jobs/applications/${applicationId}`, data),
};

// ================================
// ADMIN API
// ================================
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId, data) =>
    api.put(`/admin/users/${userId}/toggle-status`, data),
  verifyAlumni: (data) => api.post('/admin/verify-alumni', data),
  getPlacementAnalytics: (params) =>
    api.get('/admin/analytics/placements', { params }),
  getMentorshipAnalytics: () => api.get('/admin/analytics/mentorships'),
};

export default api;

