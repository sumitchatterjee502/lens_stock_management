'use client';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import DatatableFilter from '@/components/Slice/UI/DatatableFilter';
import DatatableHeader from '@/components/Slice/UI/DatatableHeader';
import DataTableHeaderActions from '@/components/Slice/UI/DataTableHeaderActions';
import DataTableContent from '@/components/Slice/UI/DataTableContent';
import ConfirmAlert from '@/components/Slice/UI/ConfirmAlert';
import PopupContainer from '@/components/Slice/popup/PopupContainer';
import { deleteAdminManagement, getAllAdminList } from '@/lib/api/AdminManagement';
import { useSession } from 'next-auth/react';
import { toast } from 'react-toastify';
import { AddNewAdminSchema, addNewAdminSchema } from '../_schemas/AddNewAdmin.schemas';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import UpdateAdminForm from './UpdateAdminForm';
import PopupHeader from '@/components/Slice/popup/PopupHeader';
import { redirect } from 'next/navigation';
import AddNewAdmin from './AddNewAdmin';
import RightSideWraper from '@/components/Slice/wraper/RightSideWraper';
import GetStatusIcon from '@/components/shared/Status/GetStatusIcon';
import GetStatusColor from '@/components/shared/Status/GetStatusColor';

export default function DataTable() {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateAdminFormData, setShowUpdateAdminFormData] = useState(false);
  const [updateAdminId, setUpdateAdminId] = useState<number>(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteAdminId, setDeleteAdminId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [data, setData] = useState<any[]>([]);
  const isFetchingRef = useRef(false);
  const { register, handleSubmit, formState: { errors } } = useForm<AddNewAdminSchema>({
    resolver: yupResolver(addNewAdminSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: '2',
      status: '1' as '1' | '2' | '3',
    },
  });
  

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'inactive', label: 'Inactive' },
  ];

  const getStatusIcon = (status: string) => {
    return GetStatusIcon(status);
  };

  const getStatusColor = (status: string) => {
    return GetStatusColor(status);
  };

  // Filter data
  const filteredData = data.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.role.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    
    const matchesDateFrom = !dateFrom || new Date(item.date) >= new Date(dateFrom);
    const matchesDateTo = !dateTo || new Date(item.date) <= new Date(dateTo);
    
    return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedItems(currentData.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id: number) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(item => item !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setStatusFilter('all');
  };

    const tableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Name', key: 'name' },
        { label: 'Email', key: 'email' },
        { label: 'Role', key: 'role' },
        { label: 'Date', key: 'date' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
        // { label: 'Amount', key: 'amount' },
    ];

    const handleAddNewRecord = (formData: AddNewAdminSchema) => {
        console.log('formData', formData);
    }

    // Show Update Admin Form
    const showUpdateAdminForm = (id: number) => {
        setShowUpdateAdminFormData(true);
        setUpdateAdminId(id);
    }

    // Show Delete Admin Form - opens confirmation popup
    const showDeleteAdminForm = (id: number) => {
        const token = (session as any)?.accessToken as string | undefined;
        if (!token) {
            toast.error('Please login to delete admin');
            return;
        }
        setDeleteAdminId(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        const token = (session as any)?.accessToken as string | undefined;
        if (!token || deleteAdminId == null) return;
        setDeleteLoading(true);
        try {
            const response = await deleteAdminManagement(deleteAdminId, token);
            if (response.status === 200) {
                toast.success('Admin deleted successfully');
                setShowDeleteConfirm(false);
                setDeleteAdminId(null);
                fetchAdminList(false);
            } else {
                toast.error(response.data?.message ?? 'Failed to delete admin');
            }
        } catch (error: any) {
            console.error('Error deleting admin:', error);
            toast.error(error.response?.data?.message ?? 'Failed to delete admin');
        } finally {
            setDeleteLoading(false);
        }
    };

    // Fetch Admin List function - extracted to be reusable
    const fetchAdminList = useCallback(async (showToast: boolean = true) => {
        const token = (session as any)?.accessToken as string | undefined;
        
        if (!token) {
            return;
        }
        
        // Prevent duplicate API calls
        if (isFetchingRef.current) {
            return;
        }
        
        isFetchingRef.current = true;
        try {
            const response = await getAllAdminList(token);
            if (response.status === 200) {
                const responseData = response.data.responseData
                const TableData: any[] = [];
                responseData.forEach((item: any) => {
                    TableData.push({
                        id: item.id,
                        name: [item.firstName, item.lastName].filter(Boolean).join(' '),
                        email: item.email,
                        role: item.roles.map((role: any) => role.name).join(', '),
                        date: item.createdAt,
                        status: item.isActive === true ? 'active' : 'inactive',
                    });
                });
                setData(TableData);
                if (showToast) {
                    toast.success(response.data.message);
                }
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error fetching admin list:', error);
            toast.error('Failed to fetch admin list');
        } finally {
            isFetchingRef.current = false;
        }
    }, [session]);

    useEffect(() => {
        fetchAdminList();
    }, [fetchAdminList]);

  return (
    <RightSideWraper>
        
        {/* Header Area */}
        <DatatableHeader 
            title="Admin Management" 
            description="Management/admin-managements" 
        />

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
          data={data}
          clearFilters={clearFilters}
        />
        

        {/* Table Design & Actions Area */}
        <div 
          className="bg-white rounded-xl overflow-hidden"
          style={{ boxShadow: '0 4px 15px #667eea4d' }}
        >
          {/* Table Header Actions Area */}
            <DataTableHeaderActions
                selectedItems={selectedItems}
                setShowAddModal={setShowAddModal}
                title="All Records"
                description="All Records"
                exportButton={false}
                addButtonText="Add New Admin"
            />

            {/* Table */}
            <DataTableContent
                tableHeader={tableHeader}
                selectedItems={selectedItems}
                currentData={currentData}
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
                showUpdateAdminForm={showUpdateAdminForm}
                showDeleteAdminForm={showDeleteAdminForm}
            />
        </div>

      {/* Add New Modal */}
      {showAddModal && (
        <PopupContainer>
            <PopupHeader title="Add New Record" onClose={setShowAddModal} />

            <AddNewAdmin
                setShowAddModal={setShowAddModal}
                onAddSuccess={() => fetchAdminList(false)}
            />
        </PopupContainer>
      )}

      {/* Update Admin Form */}
      {showUpdateAdminFormData && (
        <UpdateAdminForm 
          id={updateAdminId} 
          setShowUpdateAdminFormData={setShowUpdateAdminFormData}
          onUpdateSuccess={() => fetchAdminList(false)}
        />
      )}

      <ConfirmAlert
        open={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setDeleteAdminId(null); }}
        title="Delete admin?"
        message="Are you sure you want to delete this admin? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        variant="danger"
        loading={deleteLoading}
      />
    </RightSideWraper>
  );
}