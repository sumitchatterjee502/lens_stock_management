"use client";

import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import { useEffect, useMemo, useState } from "react";
import { getPermissions as getPermissionsApi, deletePermission } from "@/lib/api/PermissionManagements";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import ConfirmAlert from "@/components/Slice/UI/ConfirmAlert";
import { CheckIcon } from "lucide-react";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import DatatableFilter from "@/components/Slice/UI/DatatableFilter";
import AddNewPermission from "./AddNewPermission";

export default function PermissionList() {
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [showAddModal, setShowAddModal] = useState<boolean>(false);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [dateFrom, setDateFrom] = useState<string>('');
    const [dateTo, setDateTo] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [statusOptions] = useState([
        { value: 'all', label: 'All Status' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ]);
    const [status, setStatus] = useState<string>('all');
    const [updatePermissionId, setUpdatePermissionId] = useState<number>(0);
    const [viewPermissionId, setViewPermissionId] = useState<number>(0);
    const [showUpdatePermissionForm, setShowUpdatePermissionForm] = useState<boolean>(false);
    const [showViewPermissionForm, setShowViewPermissionForm] = useState<boolean>(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
    const [deletePermissionId, setDeletePermissionId] = useState<number | null>(null);
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false);

    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions: { id: number; name: string; module: string; action: string }[] = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewPermission = useMemo(
        () => userPermissions.some((p) => p.name === "permission:read"),
        [userPermissions]
    );
    const canEditPermission = useMemo(
        () => userPermissions.some((p) => p.name === "permission:update"),
        [userPermissions]
    );
    const canDeletePermission = useMemo(
        () => userPermissions.some((p) => p.name === "permission:delete"),
        [userPermissions]
    );

    const showUpdatePermissionFormData = (id: number) => {
        setShowUpdatePermissionForm(true);
        setUpdatePermissionId(id);
    }
    const showDeletePermissionFormData = (id: number) => {
        if (!token) {
            toast.error("Please login to delete permission");
            return;
        }
        setDeletePermissionId(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (!token || deletePermissionId == null) return;
        setDeleteLoading(true);
        try {
            const response = await deletePermission(token, String(deletePermissionId));
            if (response.status === 200) {
                toast.success("Permission deleted successfully");
                setShowDeleteConfirm(false);
                setDeletePermissionId(null);
                getPermissions();
            } else {
                toast.error((response.data?.message as string) ?? "Failed to delete permission");
            }
        } catch (error: any) {
            console.error("Error deleting permission:", error);
            toast.error(error.response?.data?.message ?? "Failed to delete permission");
        } finally {
            setDeleteLoading(false);
        }
    };
    const showViewPermissionFormData = (id: number) => {
        setShowViewPermissionForm(true);
        setViewPermissionId(id);
    }
    const clearFilters = () => {
        setSearchTerm('');
        setDateFrom('');
        setDateTo('');
        setStatusFilter('all');
    }

    const handleSelectItem = (id: number) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter((item: number) => item !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    }
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const pageIds = filteredData.slice(startIndex, endIndex).map((p: any) => p.id);
            setSelectedItems((prev) => [...new Set([...prev, ...pageIds])]);
        } else {
            const pageIds = filteredData.slice(startIndex, endIndex).map((p: any) => p.id);
            setSelectedItems((prev) => prev.filter((id) => !pageIds.includes(id)));
        }
    }
    const getPermissions = async () => {
        const response = await getPermissionsApi(token as string);
        if (response.status === 200) {
            const data = response.data?.responseData ?? response.data;
            const list = Array.isArray(data) ? data : (data ? [data] : []);
            setPermissions(list);
            setCurrentPage(1);
        } else {
            setError(response.data?.message ?? "Failed to fetch permissions");
            toast.error((response.data?.message as string) ?? "Failed to fetch permissions");
        }
    }

    // Filter data using DatatableFilter values (search, date range, status)
    const filteredData = useMemo(() => {
        return permissions.filter((permission: any) => {
            const name = String(permission?.name ?? '').toLowerCase();
            const description = String(permission?.description ?? '').toLowerCase();
            const search = searchTerm.trim().toLowerCase();
            const matchesSearch =
                !search ||
                name.includes(search) ||
                description.includes(search);

            const permStatus =
                permission?.status ?? (permission?.isActive === true || permission?.isActive === 'true' ? 'active' : 'inactive');
            const matchesStatus = statusFilter === 'all' || permStatus === statusFilter;

            const createdAt = permission?.createdAt ?? permission?.created_at;
            const matchesDateFrom =
                !dateFrom || !createdAt || new Date(createdAt) >= new Date(dateFrom);
            const matchesDateTo =
                !dateTo || !createdAt || new Date(createdAt) <= new Date(dateTo);

            return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
        });
    }, [permissions, searchTerm, statusFilter, dateFrom, dateTo]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, dateFrom, dateTo]);

    // Client-side pagination: 10 items per page
    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(filteredData.length / itemsPerPage)),
        [filteredData.length, itemsPerPage]
    );
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = useMemo(
        () => filteredData.slice(startIndex, endIndex),
        [filteredData, startIndex, endIndex]
    );

    const dynamicTableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Module Name', key: 'name' },
        { label: 'Module Description', key: 'description' },
        { label: 'Action', key: 'action' },
    ];
    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
    }
    const getStatusColor = (status: string) => {
        return GetStatusColor(status);
    }   
    useEffect(() => {
        getPermissions();
    }, []);
    return (
        <div>
            {/* Header Area */}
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
                data={permissions}
                clearFilters={clearFilters}
            />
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
                    addButtonText="Add New Permission"
                />
                <DynamicTableContent
                    tableHeader={dynamicTableHeader}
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
                    showViewAdminForm={canViewPermission ? showViewPermissionFormData : undefined}
                    showUpdateAdminForm={canEditPermission ? showUpdatePermissionFormData : undefined}
                    showDeleteAdminForm={canDeletePermission ? showDeletePermissionFormData : undefined}
                />
            </div>
            {showAddModal && 
                <AddNewPermission setShowAddPermissionForm={setShowAddModal} onAddSuccess={getPermissions} />
            }
            <ConfirmAlert
                open={showDeleteConfirm}
                onClose={() => { setShowDeleteConfirm(false); setDeletePermissionId(null); }}
                title="Delete permission?"
                message="Are you sure you want to delete this permission? This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={handleConfirmDelete}
                variant="danger"
                loading={deleteLoading}
            />
        </div>
    );
}