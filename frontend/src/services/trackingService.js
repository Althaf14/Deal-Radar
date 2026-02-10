import api from './api';

const trackShopView = async (shopId) => {
    const response = await api.post('/track/shop-view', { shopId });
    return response.data;
};

const trackingService = {
    trackShopView,
};

export default trackingService;
