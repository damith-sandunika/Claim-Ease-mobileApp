import api from './axiosInstance';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  googleLogin: (payload) => api.post('/auth/google', payload).then((r) => r.data.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
};

export const settingsApi = {
  getBranding: () => api.get('/settings/branding').then((r) => r.data.data),
};

export const userApi = {
  uploadMyAvatar: (asset) => {
    const fd = new FormData();
    const uri = asset.uri;
    const filename = asset.fileName || uri.split('/').pop() || `avatar_${Date.now()}.jpg`;
    const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
    const mimeType =
      asset.mimeType ||
      (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');
    fd.append('file', { uri, name: filename, type: mimeType });
    return api
      .post('/users/me/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 45000,
      })
      .then((r) => r.data.data);
  },
};

export const policyApi = {
  getAll: () => api.get('/policies').then((r) => r.data.data),
  getById: (id) => api.get(`/policies/${id}`).then((r) => r.data.data),
  getMy: () => api.get('/policies/my').then((r) => r.data.data),
  getExpiring: (days = 30) => api.get('/policies/expiring', { params: { days } }).then((r) => r.data.data),
  create: (payload) => api.post('/policies', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/policies/${id}`, payload).then((r) => r.data.data),
};

export const claimApi = {
  list: (params) => api.get('/claims', { params }).then((r) => r.data.data),
  listPaged: (params) => api.get('/claims/paged', { params }).then((r) => r.data.data),
  getDetail: (id) => api.get(`/claims/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/claims', payload).then((r) => r.data.data),
  uploadDocument: (claimId, asset, category = 'ACCIDENT_PHOTO') => {
    const fd = new FormData();
    const uri = asset.uri;
    const filename = asset.fileName || uri.split('/').pop() || `photo_${Date.now()}.jpg`;
    const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
    const mimeType =
      asset.mimeType ||
      (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');
    fd.append('file', { uri, name: filename, type: mimeType });
    fd.append('category', category);
    return api
      .post(`/claims/${claimId}/documents`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 45000,
      })
      .then((r) => r.data.data);
  },
  assignAssessor: (claimId, payload) =>
    api.patch(`/claims/${claimId}/assign-assessor`, payload).then((r) => r.data.data),
  submitAssessment: (claimId, payload) =>
    api.post(`/claims/${claimId}/assessment`, payload).then((r) => r.data.data),
  updateStatus: (claimId, payload) =>
    api.patch(`/claims/${claimId}/status`, payload).then((r) => r.data.data),
};

export const assessorApi = {
  getAll: () => api.get('/assessors').then((r) => r.data.data),
  getMe: () => api.get('/assessors/me').then((r) => r.data.data),
};

export const garageApi = {
  getAll: (params) => api.get('/garages', { params }).then((r) => r.data.data),
  getDetail: (id) => api.get(`/garages/${id}`).then((r) => r.data.data),
  updateApproval: (id, approved) =>
    api.patch(`/garages/${id}/approval`, { approved }).then((r) => r.data.data),
};

export const estimateApi = {
  requestEstimates: (claimId, garageIds) =>
    api.post(`/claims/${claimId}/estimates/request`, { garageIds }).then((r) => r.data.data),
  getMyEstimates: () => api.get('/garages/my/estimates').then((r) => r.data.data),
  submitEstimate: (claimId, payload) =>
    api.post(`/claims/${claimId}/estimates`, payload).then((r) => r.data.data),
  compare: (claimId) => api.get(`/claims/${claimId}/estimates/compare`).then((r) => r.data.data),
  select: (claimId, estimateId, payload) =>
    api.patch(`/claims/${claimId}/estimates/${estimateId}/select`, payload).then((r) => r.data.data),
  submitFinalBill: (claimId, payload) =>
    api.post(`/claims/${claimId}/final-bill`, payload).then((r) => r.data.data),
};

export const approvalApi = {
  getRules: () => api.get('/approval-rules').then((r) => r.data.data),
  getPending: () => api.get('/approvals/pending').then((r) => r.data.data),
  decide: (claimId, approvalId, payload) =>
    api.post(`/claims/${claimId}/approvals/${approvalId}/decide`, payload).then((r) => r.data.data),
};

export const suspiciousApi = {
  getFlagged: () => api.get('/claims/suspicious').then((r) => r.data.data),
  flag: (claimId, payload) =>
    api.post(`/claims/${claimId}/suspicious/flag`, payload).then((r) => r.data.data),
  resolve: (claimId, payload) =>
    api.post(`/claims/${claimId}/suspicious/resolve`, payload).then((r) => r.data.data),
};

export const paymentApi = {
  record: (claimId, payload) =>
    api.post(`/claims/${claimId}/payment`, payload).then((r) => r.data.data),
};

export const notificationApi = {
  list: () => api.get('/notifications').then((r) => r.data.data),
  unreadCount: () => api.get('/notifications/unread-count').then((r) => r.data.data.count),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  registerPushToken: (token) => api.post('/notifications/push-token', { token }),
};

export const reportApi = {
  summary: (params) => api.get('/reports/summary', { params }).then((r) => r.data.data),
};

export const aiApi = {
  analyzeDamage: (claimId) => api.post(`/ai/claims/${claimId}/damage-analysis`, null, { timeout: 45000 }).then((r) => r.data.data),
  auditFraud: (claimId) => api.post(`/ai/claims/${claimId}/fraud-audit`, null, { timeout: 45000 }).then((r) => r.data.data),
  auditQuotes: (claimId) => api.post(`/ai/claims/${claimId}/quote-audit`, null, { timeout: 45000 }).then((r) => r.data.data),
};

export const adminApi = {
  listStaff: () => api.get('/admin/users/staff').then((r) => r.data.data),
  listPolicyholders: () => api.get('/admin/users/policyholders').then((r) => r.data.data),
  updateUserStatus: (id, active) =>
    api.patch(`/admin/users/${id}/status`, { active }).then((r) => r.data.data),
  getAuditLogs: () => api.get('/audit-logs').then((r) => r.data.data),
  getNotificationLogs: (channel) =>
    api.get('/notification-logs', { params: channel ? { channel } : {} }).then((r) => r.data.data),
  getSettings: () => api.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (settings) => api.put('/admin/settings', { settings }).then((r) => r.data.data),
};
