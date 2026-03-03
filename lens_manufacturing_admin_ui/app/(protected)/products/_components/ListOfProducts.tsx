'use client';
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import { useEffect, useState, useRef, useMemo } from "react";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import { useSession } from "next-auth/react";
import { getListOfProducts, searchProducts, deleteProduct } from "@/lib/api/ProductManagement";
import { toast } from "react-toastify";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { getListOfCoatings } from "@/lib/api/Coating";
import DatatableSearch, { SearchField } from "@/components/Slice/UI/DatatableSearch";
import ConfirmAlert from "@/components/Slice/UI/ConfirmAlert";
import AddNewProducts from "./AddNewProducts";
import ImportProducts from "./ImportProducts";
import EditProductDetails from "./EditProductDetails";

const ListOfProducts = () => {
    const [showAddModal, setShowAddModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editProductId, setEditProductId] = useState<number | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteProductId, setDeleteProductId] = useState<number | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [startIndex, setStartIndex] = useState<number>(0);
    const [endIndex, setEndIndex] = useState<number>(0);
    const [filteredData, setFilteredData] = useState<any[]>([]);
    const [searchParams, setSearchParams] = useState({
        skuName: '',
        skuCode: '',
        coatingId: '',
        categoryId: '',
        status: '',
    });
    const [categories, setCategories] = useState<any[]>([]);
    const [coatings, setCoatings] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const isFetchingRef = useRef(false);
    const hasInitialFetchRef = useRef(false);
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canEditProduct = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "product:update"), [userPermissions]);
    const canDeleteProduct = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "product:delete"), [userPermissions]);

    const handleSelectAll = () => {};
    const handleSelectItem = () => {};

    const showDeleteAdminForm = (id: number) => {
        if (!token) {
            toast.error("Please login to delete product");
            return;
        }
        setDeleteProductId(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (!token || deleteProductId == null) return;
        setDeleteLoading(true);
        try {
            const response = await deleteProduct(token, deleteProductId);
            if (response.status === 200) {
                toast.success("Product deleted successfully");
                setShowDeleteConfirm(false);
                setDeleteProductId(null);
                if (isSearching) {
                    await handleSearch(currentPage, itemsPerPage);
                } else {
                    await fetchProducts(currentPage, itemsPerPage);
                }
            } else {
                toast.error(response.data?.message ?? "Failed to delete product");
            }
        } catch (error: any) {
            console.error("Error deleting product:", error);
            toast.error(error.response?.data?.message ?? "Failed to delete product");
        } finally {
            setDeleteLoading(false);
        }
    };
    
    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
    };
    
    const getStatusColor = (status: string) => {
        return GetStatusColor(status);
    };

    const transformProductsData = (productsData: any[]) => {
        return productsData.map((product: any) => ({
            id: product.id,
            //name: product.skuName,
            subCategoryName: product.subCategory?.name || '-',
            skuCode: product.skuCode,
            skuName: product.skuName,
            description: product.description,
            details: product.details,
            groupName: product.groupName,
            categoryName: product.category?.name || '-',
            coatingName: product.coating?.name || '-',
            barCodeNo: product.barCodeNo,
            qty: product.qty,
            price: product.price,
            eyeType: product.eyeType,
            sph: product.sph,
            cyl: product.cyl,
            add: product.add,
            axis: product.axis,
            shortfall: product.shortfall,
            date: product.createdAt,
            status: product.status === true ? 'active' : 'inactive',
        }));
    };

    const fetchProducts = async (page: number = currentPage, limit: number = itemsPerPage) => {
        if (!token || isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const response = await getListOfProducts(token as string, page, limit);
            if (response.status === 200) {
                const productsData = response.data.responseData?.data || [];
                const pagination = response.data.responseData?.pagination || {};
                
                const transformedProducts = transformProductsData(productsData);
                
                setProducts(transformedProducts);
                setTotalPages(pagination.totalPages || 1);
                setCurrentPage(pagination.page || 1);
                setItemsPerPage(pagination.limit || 10);
                
                const start = ((pagination.page || 1) - 1) * (pagination.limit || 10);
                const end = Math.min(start + transformedProducts.length, pagination.total || 0);
                setStartIndex(start);
                setEndIndex(end);
                setFilteredData(transformedProducts);
                
                if (!hasInitialFetchRef.current) {
                    hasInitialFetchRef.current = true;
                    toast.success(response.data.message || 'Products fetched successfully');
                }
            } else {
                toast.error(response.data.message || 'Failed to fetch products');
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Failed to fetch products');
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    };

    const handleSearch = async (page: number = currentPage, limit: number = itemsPerPage) => {
        if (!token || isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const searchPayload: any = {
                page,
                limit,
            };

            if (searchParams.skuName) searchPayload.skuName = searchParams.skuName;
            if (searchParams.skuCode) searchPayload.skuCode = searchParams.skuCode;
            if (searchParams.coatingId) searchPayload.coatingId = Number(searchParams.coatingId);
            if (searchParams.categoryId) searchPayload.categoryId = Number(searchParams.categoryId);
            if (searchParams.status) searchPayload.status = searchParams.status === 'true';

            const response = await searchProducts(token as string, searchPayload);
            if (response.status === 200) {
                const productsData = response.data.responseData?.data || [];
                const pagination = response.data.responseData?.pagination || {};
                
                const transformedProducts = transformProductsData(productsData);
                
                setProducts(transformedProducts);
                setTotalPages(pagination.totalPages || 1);
                setCurrentPage(pagination.page || 1);
                setItemsPerPage(pagination.limit || 10);
                
                const start = ((pagination.page || 1) - 1) * (pagination.limit || 10);
                const end = Math.min(start + transformedProducts.length, pagination.total || 0);
                setStartIndex(start);
                setEndIndex(end);
                setFilteredData(transformedProducts);
                
                toast.success(response.data.message || 'Search completed successfully');
            } else {
                toast.error(response.data.message || 'Search failed');
            }
        } catch (error) {
            console.error('Error searching products:', error);
            toast.error('Failed to search products');
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    };

    const onSearchClick = async () => {
        setCurrentPage(1);
        setIsSearching(true);
        await handleSearch(1, itemsPerPage);
    };

    const clearSearch = () => {
        setSearchParams({
            skuName: '',
            skuCode: '',
            coatingId: '',
            categoryId: '',
            status: '',
        });
        setIsSearching(false);
        setCurrentPage(1);
        fetchProducts(1, itemsPerPage);
    };

    const fetchCategoriesAndCoatings = async () => {
        if (!token) return;
        try {
            const [categoriesRes, coatingsRes] = await Promise.all([
                getListOfCategories(token),
                getListOfCoatings(token),
            ]);
            if (categoriesRes.status === 200) setCategories(categoriesRes.data.responseData ?? []);
            if (coatingsRes.status === 200) setCoatings(coatingsRes.data.responseData ?? []);
        } catch (e) {
            console.error('Error fetching categories/coatings:', e);
        }
    };

    const productsTableHeader = [
        { label: 'ID', key: 'id' },
        //{ label: 'Name', key: 'name' },
        { label: 'Product Name', key: 'subCategoryName', width: '200px' },
        { label: 'SKU Code', key: 'skuCode', width: '200px' },
        { label: 'SKU Name', key: 'skuName', width: '200px' },
        { label: 'Category', key: 'categoryName', width: '200px' },
        { label: 'Coating', key: 'coatingName' },
        { label: 'Group', key: 'groupName', width: '200px' },
        { label: 'Qty', key: 'qty' },
        { label: 'Price', key: 'price' },
        { label: 'Eye Type', key: 'eyeType' },
        { label: 'SPH', key: 'sph' },
        { label: 'CYL', key: 'cyl' },
        { label: 'ADD', key: 'add' },
        { label: 'Axis', key: 'axis' },
        { label: 'Shortfall', key: 'shortfall' },
        { label: 'Date', key: 'date', width: '150px' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
    ];

    // Initial fetch - only runs once when token is available
    useEffect(() => {
        if (token && !hasInitialFetchRef.current) {
            fetchCategoriesAndCoatings();
            fetchProducts(1, 10);
        }
    }, [token]);

    // Handle pagination changes - only runs when page/limit changes after initial load
    useEffect(() => {
        if (!token || !hasInitialFetchRef.current) return;
        
        if (isSearching) {
            handleSearch(currentPage, itemsPerPage);
        } else {
            fetchProducts(currentPage, itemsPerPage);
        }
    }, [currentPage, itemsPerPage]);

    // Define search fields configuration
    const searchFields: SearchField[] = [
        {
            key: 'skuName',
            label: 'Name',
            type: 'text',
            placeholder: 'Product name',
        },
        {
            key: 'skuCode',
            label: 'SKU Code',
            type: 'text',
            placeholder: 'SKU code',
        },
        {
            key: 'categoryId',
            label: 'Category',
            type: 'select',
            optionsKey: 'categories',
        },
        {
            key: 'coatingId',
            label: 'Coating',
            type: 'select',
            optionsKey: 'coatings',
        },
        {
            key: 'status',
            label: 'Status',
            type: 'select',
            options: [
                { value: '', label: 'All Status' },
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' },
            ],
        },
    ];

    const handleSearchParamsChange = (params: Record<string, any>) => {
        setSearchParams({
            skuName: params.skuName ?? '',
            skuCode: params.skuCode ?? '',
            coatingId: params.coatingId ?? '',
            categoryId: params.categoryId ?? '',
            status: params.status ?? '',
        });
    };

    return (
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
            {/* Search Form */}
            <DatatableSearch
                fields={searchFields}
                searchParams={searchParams}
                setSearchParams={handleSearchParamsChange}
                onSearch={onSearchClick}
                onClear={clearSearch}
                isSearching={isSearching}
                optionsData={{
                    categories,
                    coatings,
                }}
                columns={6}
            />

            <DataTableHeaderActions
                selectedItems={selectedItems}
                setShowAddModal={setShowAddModal}
                title="All Products"
                description="Products"  
                exportButton={false}
                addButtonText="Add New Product"
                importButtonText="Import Products"
                onImportClick={() => setShowImportModal(true)}
            />
            {showAddModal && (
                <AddNewProducts
                    setShowAddProductForm={setShowAddModal}
                    onAddSuccess={() => fetchProducts(1, itemsPerPage)}
                />
            )}
            {showImportModal && (
                <ImportProducts
                    setShowImportForm={setShowImportModal}
                    onImportSuccess={() => fetchProducts(1, itemsPerPage)}
                />
            )}
            {editProductId != null && (
                <EditProductDetails
                    productId={editProductId}
                    setShowEditForm={(show) => !show && setEditProductId(null)}
                    onUpdateSuccess={() => {
                        if (isSearching) handleSearch(currentPage, itemsPerPage);
                        else fetchProducts(currentPage, itemsPerPage);
                    }}
                />
            )}
            <ConfirmAlert
                open={showDeleteConfirm}
                onClose={() => { setShowDeleteConfirm(false); setDeleteProductId(null); }}
                title="Delete product?"
                message="Are you sure you want to delete this product? This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={handleConfirmDelete}
                variant="danger"
                loading={deleteLoading}
            />
            <DynamicTableContent
                tableHeader={productsTableHeader}
                selectedItems={selectedItems}
                currentData={products}
                handleSelectAll={handleSelectAll}
                handleSelectItem={handleSelectItem}
                getStatusIcon={getStatusIcon}
                getStatusColor={getStatusColor}
                itemsPerPage={itemsPerPage}
                setItemsPerPage={setItemsPerPage}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages}
                startIndex={startIndex}
                endIndex={endIndex}
                filteredData={filteredData}
                showUpdateAdminForm={canEditProduct ? (id) => setEditProductId(id) : undefined}
                showDeleteAdminForm={canDeleteProduct ? showDeleteAdminForm : undefined}
            />
        </div>
    );
};

export default ListOfProducts;