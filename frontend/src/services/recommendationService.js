import api from './api';

const getRecommendations = async () => {
    const response = await api.get('/recommendations');
    return response.data;
};

const recommendationService = {
    getRecommendations,
};

export default recommendationService;
