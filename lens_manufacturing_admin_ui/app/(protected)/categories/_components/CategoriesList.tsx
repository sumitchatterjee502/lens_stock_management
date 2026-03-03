'use client';
import PopupContainer from '@/components/Slice/popup/PopupContainer';
import PopupHeader from '@/components/Slice/popup/PopupHeader';
import DataTableContent from '@/components/Slice/UI/DataTableContent';
import DataTableHeaderActions from '@/components/Slice/UI/DataTableHeaderActions';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import AddNewCategoryForm from './AddNewCategoryForm';
import { getListOfCategories, getCategoryData, deleteCategoryData } from '@/lib/api/CategoryManagement';
import { useSession } from 'next-auth/react';
import { toast } from 'react-toastify';
import UpdateCategoryForm from './UpdateCategoryForm';
import GetStatusIcon from '@/components/shared/Status/GetStatusIcon';
import GetStatusColor from '@/components/shared/Status/GetStatusColor';
import DatatableFilter from '@/components/Slice/UI/DatatableFilter';

export default function CategoriesList() {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canEditCategory = useMemo(() => userPermissions.some((p: { name: string }) => p.name === 'category:update'), [userPermissions]);
    const canDeleteCategory = useMemo(() => userPermissions.some((p: { name: string }) => p.name === 'category:delete'), [userPermissions]);
    const selectedItems: number[] = [];
    const handleSelectAll = () => {};
    const handleSelectItem = () => {};
    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
      };
    
      const getStatusColor = (status: string) => {
        return GetStatusColor(status);
      };
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showUpdateCategoryFormData, setShowUpdateCategoryFormData] = useState(false);
    const [updateCategoryId, setUpdateCategoryId] = useState<number>(0);
    const [showDeleteCategoryFormData, setShowDeleteCategoryFormData] = useState(false);
    const [deleteCategoryId, setDeleteCategoryId] = useState<number>(0);
    const [categoryData, setCategoryData] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [statusOptions, setStatusOptions] = useState([
        { value: 'all', label: 'All Status' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ]);
    const clearFilters = () => {
        setSearchTerm('');
        setDateFrom('');
        setDateTo('');
        setStatusFilter('all');
    }
    const showUpdateCategoryForm = (id: number) => {
        setShowUpdateCategoryFormData(true);
        setUpdateCategoryId(id);
    }

    const showDeleteCategoryForm = async (id: number) => {
      setShowDeleteCategoryFormData(true);
      setDeleteCategoryId(id);
      try {
          const response = await deleteCategoryData(id, token as string);
          if (response.statusCode === 200) {
            toast.success('Category deleted successfully');
            fetchCategories(false);
          } else {
            toast.error(response.data.message);
          }
      } catch (error) {
          console.error('Error deleting category:', error);
          toast.error('Failed to delete category');
      } finally {
          setShowDeleteCategoryFormData(false);
          setDeleteCategoryId(0);
      }
    }
   
    const [categories, setCategories] = useState<any[]>([]);
    const isFetchingRef = useRef(false);

    const categoriesTableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Name', key: 'name' },
        { label: 'Code', key: 'code' },
        { label: 'Image', key: 'image' },
        { label: 'Date', key: 'date' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
    ];

    const fetchCategories = useCallback(async (showToast: boolean = true) => {
        if (!token) {
            return;
        }
        
        // Prevent duplicate API calls
        if (isFetchingRef.current) {
            return;
        }
        
        isFetchingRef.current = true;
        try {
            const response = await getListOfCategories(token);
            if (response.status === 200) {
                const categories = response.data.responseData;
                const categoriesData: any[] = [];
                categories.forEach((category: any) => {
                    categoriesData.push({
                        id: category.id,
                        name: category.name,
                        code: category.code,
                        image: category.images?.[0]?.image, // Store image URL as string
                        status: category.status === true ? 'active' : 'inactive',
                        date: category.createdAt,
                    });
                });
                setCategories(categoriesData);
                if (showToast) {
                    toast.success(response.data.message);
                }
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to fetch categories');
        } finally {
            isFetchingRef.current = false;
        }
    }, [token]);

    // Pagination
  const totalPagesCategories = Math.ceil(categories.length / itemsPerPage);
  const startIndexCategories = (currentPage - 1) * itemsPerPage;
  const endIndexCategories = startIndexCategories + itemsPerPage;
  const currentDataCategories = categories.slice(startIndexCategories, endIndexCategories);

    useEffect(() => {        
        fetchCategories();
    }, [fetchCategories]);
    return (

        <div 
          className="bg-white rounded-xl overflow-hidden"
          style={{ boxShadow: '0 4px 15px #667eea4d' }}
        >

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
                filteredData={categories}
                data={categories}
                clearFilters={clearFilters}
            />
            {/* Table Design & Actions Area */}
            <div 
            className="bg-white rounded-xl overflow-hidden"
            style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >
                <DataTableHeaderActions
                    selectedItems={selectedItems}
                    setShowAddModal={setShowAddModal}
                    title="All Records"
                    description="All Records"
                    exportButton={false}
                    addButtonText="Add New Category"
                />
                <DataTableContent 
                    tableHeader={categoriesTableHeader}
                    selectedItems={selectedItems}
                    currentData={currentDataCategories}
                    handleSelectAll={handleSelectAll}
                    handleSelectItem={handleSelectItem}
                    getStatusIcon={getStatusIcon}
                    getStatusColor={getStatusColor}
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={setItemsPerPage}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPagesCategories}
                    startIndex={startIndexCategories}
                    endIndex={endIndexCategories}
                    filteredData={currentDataCategories}
                    showUpdateAdminForm={canEditCategory ? showUpdateCategoryForm : undefined}
                    showDeleteAdminForm={canDeleteCategory ? showDeleteCategoryForm : undefined}
                />
            </div>
                {showUpdateCategoryFormData && (
                    <UpdateCategoryForm
                        id={updateCategoryId}
                        setShowUpdateCategoryForm={setShowUpdateCategoryFormData}
                        onUpdateSuccess={() => fetchCategories(false)}
                    />
                )}

            {/* Add New Modal */}
            {showAddModal && (
                <PopupContainer>
                    
                    <AddNewCategoryForm
                        setShowAddCategoryForm={setShowAddModal}
                        onAddSuccess={() => fetchCategories(false)}
                    />
                </PopupContainer>
            )}
        </div>
    )
}