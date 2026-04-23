import api from './api';

const addReview = async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
};

const getShopReviews = async (shopId) => {
    const response = await api.get(`/reviews/shop/${shopId}`);
    return response.data;
};

const getDealReviews = async (dealId) => {
    const response = await api.get(`/reviews/deal/${dealId}`);
    return response.data;
};

const getUserReviews = async () => {
    const response = await api.get('/reviews/user');
    return response.data;
};

export default {
    addReview,
    getShopReviews,
    getDealReviews,
    getUserReviews,
};
