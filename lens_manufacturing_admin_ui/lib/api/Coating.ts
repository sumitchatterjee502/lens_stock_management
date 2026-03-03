import { AddNewCoatingSchema } from "@/app/(protected)/coatings/_schemas/AddNewCoating.schemas";
import axiosInstance from "@/utils/axiosInstance";

export const getListOfCoatings = async (token: string) => {
    const response = await axiosInstance.get('/admin/coatings', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const createCoating = async (data: AddNewCoatingSchema, token: string) => {
    const response = await axiosInstance.post('/admin/coatings', data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const deleteCoating = async (id: number, token: string) => {
    const response = await axiosInstance.delete(`/admin/coatings/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const updateCoating = async (id: number, data: AddNewCoatingSchema, token: string) => {
    const response = await axiosInstance.post(`/admin/coatings/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getCoatingData = async (id: number, token: string) => {
    const response = await axiosInstance.get(`/admin/coatings/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}