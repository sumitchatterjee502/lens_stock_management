import axiosInstance from "@/utils/axiosInstance";

type SearchParams = {
    name?: string;
    skuCode?: string;
    coatingId?: number;
    categoryId?: number;
    status?: boolean;
    page?: number;
    limit?: number;
};

export const getListOfProducts = async (token: string, page: number = 1, limit: number = 10) => {
    const response = await axiosInstance.get('/admin/products', {
        params: {
            page,
            limit,
        },
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getProductsCount = async (token: string) => {
    const response = await axiosInstance.get('/admin/products/count', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const getProductsCountByCategory = async (token: string) => {
    const response = await axiosInstance.get('/admin/products/count-by-category', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const searchProducts = async (token: string, searchParams: SearchParams) => {
    const response = await axiosInstance.get('/admin/products', {
        params: searchParams,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response;
}

export type EyePayload = {
    barCodeNo: string;
    sph: number;
    cyl: number;
    add: number;
    axis: number;
};

export type CreateProductPayload = {
    name: string;
    skuCode: string;
    skuName: string;
    description?: string;
    details?: string;
    groupName: string;
    coatingId: number;
    categoryId: number;
    subCategoryId: number;
    eyeType: [
        { rightEye: EyePayload },
        { leftEye: EyePayload }
    ];
    qty: number;
    price: number;
    shortfall: number;
    status: boolean;
    importType: string;
};

export const createProduct = async (data: CreateProductPayload, token: string) => {
    const response = await axiosInstance.post('/admin/products', data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    return response;
}

export const getProductById = async (token: string, id: number) => {
    const response = await axiosInstance.get(`/admin/products/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
};

export type UpdateProductPayload = {
    name: string;
    skuCode: string;
    skuName: string;
    description?: string | null;
    details?: string | null;
    groupName: string;
    coatingId: number;
    categoryId: number;
    subCategoryId: number;
    barCodeNo: string;
    qty: number;
    price: number;
    sph: number;
    cyl: number;
    add: number;
    axis: number;
    shortfall: number;
    status: boolean;
};

export const updateProduct = async (token: string, id: number, data: UpdateProductPayload) => {
    const response = await axiosInstance.put(`/admin/products/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
    return response;
};

export const deleteProduct = async (token: string, id: number) => {
    const response = await axiosInstance.delete(`/admin/products/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response;
}

export const importProducts = async (
    token: string, 
    categoryId: number, 
    data: FormData,
    onUploadProgress?: (progressEvent: { loaded: number; total: number }) => void
) => {
    data.append('categoryId', String(Math.floor(categoryId)));
    const response = await axiosInstance.post('/admin/products/import-excel', data, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
        timeout: 300000, // 5 minutes timeout for large files
        onUploadProgress: onUploadProgress ? (progressEvent) => {
            if (progressEvent.total) {
                onUploadProgress({
                    loaded: progressEvent.loaded,
                    total: progressEvent.total,
                });
            }
        } : undefined,
    });
    return response;
}
