import axiosInstance from "@/utils/axiosInstance";

export const getListOfRoles = async (token: string) => {
    const response = await axiosInstance.get('/admin/roles', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const addNewRole = async (token: string, role: any) => {
    const response = await axiosInstance.post('/admin/roles', role, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const deleteRole = async (token: string, id: number) => {
    const response = await axiosInstance.delete(`/admin/roles/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getRoleById = async (token: string, id: number) => {
    const response = await axiosInstance.get(`/admin/roles/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const assignPermissionsToRole = async (
    token: string,
    roleId: number,
    permissionIds: number[]
) => {
    const response = await axiosInstance.put(
        `/admin/roles/${roleId}/permissions`,
        { permissionIds },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
    return response;
}