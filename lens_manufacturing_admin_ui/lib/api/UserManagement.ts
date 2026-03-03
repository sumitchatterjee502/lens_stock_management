import axiosInstance from "@/utils/axiosInstance";

type GetUsersParams = {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
};

export const getListOfUsers = async (
    token: string, 
    page: number = 1, 
    limit: number = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC'
) => {
    const response = await axiosInstance.get('/admin/users', {
        params: {
            page,
            limit,
            sortBy,
            sortOrder,
        },
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export type RegisterUserPayload = {
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    phone: string;
};

export const registerUser = async (token: string, data: RegisterUserPayload) => {
    const response = await axiosInstance.post("/user/register", data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
    return response;
};
