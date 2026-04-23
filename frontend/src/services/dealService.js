import api from './api';

const getActiveDeals = async () => {
    const response = await api.get('/deals/active');
    return response.data;
};

const getDealById = async (id) => {
    const response = await api.get(`/deals/active/${id}`);
    return response.data;
};

export default {
    getActiveDeals,
    getDealById
};
