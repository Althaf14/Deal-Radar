import api from './api';

const getShops = async (filters = {}) => {
    // Clean filters (remove empty/null values)
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
    });

    const response = await api.get('/shops', { params });
    return response.data;
};

const getShopById = async (id) => {
    const response = await api.get(`/shops/${id}`);
    return response.data;
};

const createShop = async (shopData) => {
    const response = await api.post('/shops', shopData);
    return response.data;
};

const shopService = {
    getShops,
    getShopById,
    createShop,
};

export default shopService;
