import axiosInstance from "@/utils/axiosInstance";

export const getListOfOrders = async (token: string) => {
    const response = await axiosInstance.get('/admin/orders', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const getOrderById = async (token: string, id: number) => {
    const response = await axiosInstance.get(`/admin/orders/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export const deleteOrder = async (token: string, id: number) => {
    const response = await axiosInstance.delete(`/admin/orders/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};