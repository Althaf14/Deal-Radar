import api from './api';

const getSystemStats = async () => {
    const response = await api.get('/admin/stats');
    return response.data;
};

const getAllUsers = async () => {
    const response = await api.get('/admin/users');
    return response.data;
};

const deleteUser = async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
};

const updateUserRole = async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
};

const toggleShopBlock = async (shopId) => {
    const response = await api.put(`/admin/shops/${shopId}/block`);
    return response.data;
};

const deleteReview = async (reviewId) => {
    const response = await api.delete(`/admin/reviews/${reviewId}`);
    return response.data;
};

const getAllDeals = async () => {
    const response = await api.get('/admin/deals');
    return response.data;
};

const getAuditLogs = async (page = 1, action = '') => {
    const params = new URLSearchParams({ page, limit: 50 });
    if (action) params.append('action', action);
    const response = await api.get(`/admin/audit-logs?${params}`);
    return response.data;
};

const adminService = {
    getSystemStats,
    getAllUsers,
    deleteUser,
    updateUserRole,
    toggleShopBlock,
    deleteReview,
    getAllDeals,
    getAuditLogs,
};

export default adminService;
