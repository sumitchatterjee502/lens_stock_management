import axiosInstance from "@/utils/axiosInstance";

export const getAllAdminList = async (token: string) => {
    const response = await axiosInstance.get('/admin/admins', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getAdminData = async (id: number, token: string) => {
    const response = await axiosInstance.get(`/admin/admins/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export interface payload {
    firstName: string;
    lastName: string;
    email: string;
    roleIds?: number[]; // Role ID (1: Super Admin, 2: Admin, 3: Manager, 4: User) - optional for update
    isActive: number;
}

export const updateAdminData = async (id: number, data: payload, token: string) => {
    const response = await axiosInstance.post(`/admin/admins/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const createAdminManagement = async (data: payload, token: string) => {
    const response = await axiosInstance.post('/admin/admins', data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

// Delete Admin Management
export const deleteAdminManagement = async (id: number, token: string) => {
    const response = await axiosInstance.delete(`/admin/admins/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

