import api from './api';

const trackShopView = async (shopId) => {
    const response = await api.post('/track/shop-view', { shopId });
    return response.data;
};

const trackSearch = async (category) => {
    const response = await api.post('/track/search', { category });
    return response.data;
};

const trackDealView = async (dealId) => {
    const response = await api.post('/track/deal-view', { dealId });
    return response.data;
};

const trackingService = {
    trackShopView,
    trackSearch,
    trackDealView,
};

export default trackingService;
