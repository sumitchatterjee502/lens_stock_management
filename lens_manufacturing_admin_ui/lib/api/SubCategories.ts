import axiosInstance from "@/utils/axiosInstance";
import { AddSubCategorySchema } from "@/app/(protected)/sub-categories/_schemas/AddSubCategory.schemas";

export const getListOfSubCategories = async (token: string) => {
    const response = await axiosInstance.get('/admin/sub-categories', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

type payload = {
    name: string;
    code: string;
    categoryId: number;
    coatingId: number | undefined;
    status: number | undefined;
}
export const createSubCategory = async (data: payload, token: string) => {
    const response = await axiosInstance.post('/admin/sub-categories', data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response;
}

export const deleteSubCategory = async (id: number, token: string) => {
    const response = await axiosInstance.delete(`/admin/sub-categories/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const updateSubCategory = async (id: number, data: payload, token: string) => {
    const response = await axiosInstance.post(`/admin/sub-categories/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response;
}

export const getSubCategoryById = async (id: number, token: string) => {
    const response = await axiosInstance.get(`/admin/sub-categories/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response.data.responseData;
}

export const addSubCategoryImage = async (data: FormData, token: string) => {
    const response = await axiosInstance.post('/admin/sub-cat-images', data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
    });
    return response;
}

export const deleteSubCategoryImage = async (id: number, token: string) => {
    const response = await axiosInstance.delete(`/admin/sub-cat-images/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}
