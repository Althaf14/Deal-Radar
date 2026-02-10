import api from './api';

const getSystemStats = async () => {
    const response = await api.get('/admin/stats');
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

const adminService = {
    getSystemStats,
    toggleShopBlock,
    deleteReview
};

export default adminService;
