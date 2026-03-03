import { useSession } from "next-auth/react";
import { useState, useRef, useEffect, useMemo } from "react";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import { deleteSubCategory, getListOfSubCategories } from "@/lib/api/SubCategories";
import { toast } from "react-toastify";
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import AddSubCategoryForm from "./AddSubCategoryForm";
import UpdateSubCategoryForm from "./UpdateSubCategoryForm";
import ViewSubCategoryDetails from "./ViewSubCategoryDetails";
import DatatableFilter from "@/components/Slice/UI/DatatableFilter";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";

export default function SubCategoriesList() {
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [showAddSubCategoryFormData, setShowAddSubCategoryFormData] = useState<boolean>(false);
    const [showUpdateSubCategoryFormData, setShowUpdateSubCategoryFormData] = useState<boolean>(false);
    const [updateSubCategoryId, setUpdateSubCategoryId] = useState<number | null>(null);
    const [showViewSubCategoryDetailsData, setShowViewSubCategoryDetailsData] = useState<boolean>(false);
    const [viewSubCategoryId, setViewSubCategoryId] = useState<number | null>(null);
    const [showDeleteSubCategoryFormData, setShowDeleteSubCategoryFormData] = useState<boolean>(false);
    const [deleteSubCategoryId, setDeleteSubCategoryId] = useState<number>(0);
    const [subCategories, setSubCategories] = useState<any[]>([]);
    const isFetchingRef = useRef(false);
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewSubcategory = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "subcategory:read"), [userPermissions]);
    const canEditSubcategory = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "subcategory:update"), [userPermissions]);
    const canDeleteSubcategory = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "subcategory:delete"), [userPermissions]);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [startIndex, setStartIndex] = useState<number>(0);
    const [endIndex, setEndIndex] = useState<number>(0);
    const [filteredData, setFilteredData] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [statusOptions, setStatusOptions] = useState([
        { value: 'all', label: 'All Status' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ]);
    const handleSelectAll = () => {};
    const handleSelectItem = () => {};
    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
    }
    const getStatusColor = (status: string) => {
        return GetStatusColor(status);
    }
    const clearFilters = () => {
        setSearchTerm('');
        setDateFrom('');
        setDateTo('');
        setStatusFilter('all');
    }
    const showUpdateSubCategoryForm = (id: number) => {
        if (id == null || id === undefined || Number.isNaN(Number(id))) return;
        setUpdateSubCategoryId(Number(id));
        setShowUpdateSubCategoryFormData(true);
    }

    const showViewSubCategoryDetails = (id: number) => {
        if (id == null || id === undefined || Number.isNaN(Number(id))) return;
        setViewSubCategoryId(Number(id));
        setShowViewSubCategoryDetailsData(true);
    }
    
    //Delete Sub Category
    const showDeleteSubCategoryForm = async (id: number) => {
        setShowDeleteSubCategoryFormData(true);
        setDeleteSubCategoryId(id);
        try {
            const response = await deleteSubCategory(id, token as string);
            if (response.status === 200) {
                toast.success('Sub category deleted successfully');
                fetchSubCategories();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error deleting sub category:', error);
            toast.error('Failed to delete sub category');
        } finally {
            setShowDeleteSubCategoryFormData(false);
            setDeleteSubCategoryId(0);
        }
    }
    const fetchSubCategories = async () => {
        const response = await getListOfSubCategories(token as string);
        if (response.status === 200) {
            const subCategoriesData: any[] = [];
            response.data.responseData.forEach((subCategory: any) => {
                const images = subCategory.images ?? [];
                const primaryImageObj = images.find((img: any) => (img.isPrimary === true || img.isPrimary === 'true') && img?.image);
                const fallbackImageObj = images.find((img: any) => img?.image);
                const primaryImageUrl = primaryImageObj?.image ?? fallbackImageObj?.image ?? null;
                subCategoriesData.push({
                    id: subCategory.id,
                    subCategoryName: subCategory.name,
                    categoryName: subCategory.category?.name,
                    code: subCategory.code,
                    coatingName: subCategory.coating?.name,
                    coatingCode: subCategory.coating?.code,
                    image: primaryImageUrl,
                    date: subCategory.createdAt,
                    status: subCategory.status === true ? 'active' : 'inactive',
                });
            });
            setSubCategories(subCategoriesData);
        } else {
            toast.error((response.data as { message?: string })?.message ?? 'Failed to fetch sub categories');
        }
    }


    const subCategoriesTableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Product Name', key: 'subCategoryName' },
        { label: 'Category Name', key: 'categoryName' },
        { label: 'Sub Cat Code', key: 'code' },
        { label: 'Coating Name', key: 'coatingName' },
        { label: 'Coating Code', key: 'coatingCode' },
        { label: 'Image', key: 'image' },
        { label: 'Date', key: 'date' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
    ];

    useEffect(() => {
        if (token) {
            fetchSubCategories();
        }
    }, [token]);
    return (
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
            
            {/* Filter Area */}
            <DatatableFilter
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                dateFrom={dateFrom}
                setDateFrom={setDateFrom}
                dateTo={dateTo}
                setDateTo={setDateTo}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                statusOptions={statusOptions}
                filteredData={filteredData}
                data={subCategories}
                clearFilters={clearFilters}
            />
            {/* Table Design & Actions Area */}
            <div 
            className="bg-white rounded-xl overflow-hidden"
            style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >
            
                <DataTableHeaderActions
                    selectedItems={selectedItems}
                    setShowAddModal={setShowAddSubCategoryFormData}
                    title="All Sub Categories"
                    description="Sub Categories"
                    exportButton={false}
                    addButtonText="Add New Sub Category"
                />
                <DynamicTableContent
                    tableHeader={subCategoriesTableHeader}
                    selectedItems={selectedItems}
                    currentData={subCategories}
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
                    showUpdateAdminForm={canEditSubcategory ? showUpdateSubCategoryForm : undefined}
                    showDeleteAdminForm={canDeleteSubcategory ? showDeleteSubCategoryForm : undefined}
                    showViewAdminForm={canViewSubcategory ? showViewSubCategoryDetails : undefined}
                />
            </div>

            {showAddSubCategoryFormData && (
                <AddSubCategoryForm
                    setShowAddSubCategoryForm={setShowAddSubCategoryFormData}
                    onAddSuccess={() => fetchSubCategories()}
                />
            )}

            {showUpdateSubCategoryFormData && updateSubCategoryId != null && (
                <UpdateSubCategoryForm
                    id={updateSubCategoryId}
                    setShowUpdateSubCategoryForm={(show) => {
                        setShowUpdateSubCategoryFormData(show);
                        if (!show) setUpdateSubCategoryId(null);
                    }}
                    onUpdateSuccess={() => fetchSubCategories()}
                />
            )}

            {showViewSubCategoryDetailsData && viewSubCategoryId != null && (
                <ViewSubCategoryDetails
                    id={viewSubCategoryId}
                    setShowViewSubCategoryDetails={(show) => {
                        setShowViewSubCategoryDetailsData(show);
                        if (!show) setViewSubCategoryId(null);
                    }}
                />
            )}
        </div>
    )
}