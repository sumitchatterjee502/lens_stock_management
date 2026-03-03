import axiosInstance from "@/utils/axiosInstance";

export const createCategoryManagement = async (data: FormData, token: string) => {
    const response = await axiosInstance.post('/admin/categories', data, {
        headers: {
            Authorization: `Bearer ${token}`,  
            'Content-Type': 'multipart/form-data',
        },
    });
    return response;
}

export const getListOfCategories = async (token: string) => {
    const response = await axiosInstance.get('/admin/categories', {
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });
    return response;
}

export const getCategoryData = async (id: number, token: string) => {
    const response = await axiosInstance.get(`/admin/categories/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });
    return response;
}

export const updateCategoryData = async (id: number, data: FormData, token: string) => {
    const response = await axiosInstance.post(`/admin/categories/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
    });
    return response;
}

export const deleteCategoryData = async (id: number, token: string) => {
    const response = await axiosInstance.delete(`/admin/categories/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response.data;
}

export const getListOfProducts = async (token: string) => {
    const response = await axiosInstance.get('/admin/products', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
}