import axiosInstance from "@/utils/axiosInstance";

export const getListOfBanners = async (token: string) => {
    const response = await axiosInstance.get('/admin/banners', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const getBannerById = async (token: string, id: number) => {
    const response = await axiosInstance.get(`/admin/banners/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const createBanner = async (token: string, data: any) => {
    const response = await axiosInstance.post('/admin/banners', data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const createBannerFormData = async (token: string, data: FormData) => {
    const response = await axiosInstance.post('/admin/banners', data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
        },
    });
    return response;
};

export const updateBanner = async (token: string, id: string, data: any) => {
    const response = await axiosInstance.put(`/admin/banners/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const updateBannerFormData = async (token: string, id: number, data: FormData) => {
    const response = await axiosInstance.put(`/admin/banners/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
        },
    });
    return response;
};

export const deleteBanner = async (token: string, id: string) => {
    const response = await axiosInstance.delete(`/admin/banners/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}