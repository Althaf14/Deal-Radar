import api from './api';

/**
 * ACADEMIC NOTE: Why FormData?
 * FormData is a built-in browser API that allows us to construct a set of key/value pairs representing form fields 
 * and their values, which can then be easily sent using the fetch() or axios.post() method. 
 * It is required for file uploads because binary file data cannot be sent via a standard JSON request body.
 */

const uploadService = {
    uploadProfileImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/upload/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    uploadShopImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/upload/shop', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    uploadDealImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/upload/deal', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    uploadProductImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/upload/product', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    }
};

export default uploadService;
