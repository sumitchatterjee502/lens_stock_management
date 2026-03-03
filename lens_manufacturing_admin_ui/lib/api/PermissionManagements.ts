import axiosInstance from "@/utils/axiosInstance";

export const getPermissions = async (token: string) => {
    const response = await axiosInstance.get('/admin/permissions', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getPermissionById = async (token: string, id: string) => {
    const response = await axiosInstance.get(`/admin/permissions/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export type AddNewPermissionPayload ={
    name : string,
    module : string,
    action : string,
    description : string,
}
export const addNewPermission = async (token: string, permission: AddNewPermissionPayload) => {
    const response = await axiosInstance.post('/admin/permissions', permission, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const updatePermission = async (token: string, id: string, permission: any) => {
    const response = await axiosInstance.post(`/admin/permissions/${id}`, permission, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const deletePermission = async (token: string, id: string) => {
    const response = await axiosInstance.delete(`/admin/permissions/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}