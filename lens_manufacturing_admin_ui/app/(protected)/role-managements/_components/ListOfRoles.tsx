"use client";

import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import { useEffect, useState, useRef, useMemo } from "react";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import { useSession } from "next-auth/react";
import { deleteRole, getListOfRoles } from "@/lib/api/RoleManagements";
import { toast } from "react-toastify";
import AddNewRole from "./AddNewRole";
import ViewAllRoleById from "./ViewAllRoleById";
import AssignPermission from "./AssignPermission";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import DatatableFilter from "@/components/Slice/UI/DatatableFilter";

const RoleList = () => {
    const [roles, setRoles] = useState<any[]>([]);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const isFetchingRef = useRef(false);
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewRole = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "role:read"), [userPermissions]);
    const canEditRole = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "role:update"), [userPermissions]);
    const canDeleteRole = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "role:delete"), [userPermissions]);
    const [showUpdateRoleForm, setShowUpdateRoleForm] = useState(false);
    const [updateRoleId, setUpdateRoleId] = useState<number | null>(null);
    const [showDeleteRoleForm, setShowDeleteRoleForm] = useState(false);
    const [deleteRoleId, setDeleteRoleId] = useState<number | null>(null);
    const [showViewRoleForm, setShowViewRoleForm] = useState(false);
    const [viewRoleId, setViewRoleId] = useState<number | null>(null);
    const [showAddRoleForm, setShowAddRoleForm] = useState(false);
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
    const getStatusIcon = (status: string) => GetStatusIcon(status);
    const getStatusColor = (status: string) => GetStatusColor(status);
    const clearFilters = () => {
        setSearchTerm('');
        setDateFrom('');
        setDateTo('');
        setStatusFilter('all');
        setCurrentPage(1);
    };

    const fetchRoles = async (isFetching: boolean = false) => {
        if (!token) return;
        if (isFetchingRef.current && isFetching) return;
        isFetchingRef.current = isFetching;
        try {
            const response = await getListOfRoles(token);
            if (response.status === 200) {
                const data = response.data?.responseData ?? response.data;
                const list = Array.isArray(data) ? data : [];
                const normalized = list.map((role: any) => ({
                    id: role.id,
                    name: role.name ?? role.roleName ?? "-",
                    description: role.description ?? "-",
                    status: role.isActive === true || role.isActive === "true" ? "active" : "inactive",
                    createdAt: role.createdAt ?? null,
                    updatedAt: role.updatedAt ?? null,
                }));
                setRoles(normalized);
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to fetch roles");
            }
        } catch (error) {
            console.error("Error fetching roles:", error);
            toast.error("Failed to fetch roles");
        } finally {
            isFetchingRef.current = false;
        }
    };

    // Filter data based on search and filters
    const filteredData = useMemo(() => {
        return roles.filter((role) => {
            // Search filter - search in name and description
            const matchesSearch =
                !searchTerm ||
                role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                role.description.toLowerCase().includes(searchTerm.toLowerCase());

            // Status filter
            const matchesStatus = statusFilter === "all" || role.status === statusFilter;

            // Date filters
            const matchesDateFrom =
                !dateFrom || !role.createdAt || new Date(role.createdAt) >= new Date(dateFrom);
            const matchesDateTo =
                !dateTo || !role.createdAt || new Date(role.createdAt) <= new Date(dateTo);

            return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
        });
    }, [roles, searchTerm, statusFilter, dateFrom, dateTo]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, dateFrom, dateTo]);

    const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = useMemo(
        () => filteredData.slice(startIndex, endIndex),
        [filteredData, startIndex, endIndex]
    );

    const rolesTableHeader = [
        { label: "ID", key: "id" },
        { label: "Name", key: "name" },
        { label: "Description", key: "description" },
        { label: "Status", key: "status" },
        { label: "Action", key: "action" },
    ];

    const showUpdateAdminForm = (id: number) => {
        setUpdateRoleId(id);
        setShowUpdateRoleForm(true);
    };
    const showDeleteAdminForm = async (id: number) => {
        setDeleteRoleId(id);
        setShowDeleteRoleForm(true);
        try {
            const response = await deleteRole(token as string, id);
            if (response.status === 200) {
                toast.success('Role deleted successfully');
                fetchRoles(false);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error deleting role:', error);
            toast.error('Failed to delete role');
        } finally {
            setShowDeleteRoleForm(false);
            setDeleteRoleId(0);
            isFetchingRef.current = false;
        }
    }
    const showViewAdminForm = (id: number) => {
        setViewRoleId(id);
        setShowViewRoleForm(true);
    };

    useEffect(() => {
        if (token) fetchRoles();
    }, [token]);

    return (
        <div>
            
            {/* Header Area */}
           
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
                data={roles}
                clearFilters={clearFilters}
            />
            {/* Table Design & Actions Area */}
            <div 
            className="bg-white rounded-xl overflow-hidden"
            style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >

                <DataTableHeaderActions
                    selectedItems={selectedItems}
                    setShowAddModal={setShowAddRoleForm}
                    title="All Roles"
                    description="Roles"
                    exportButton={false}
                    addButtonText="Add Role"
                />
                <DynamicTableContent
                    tableHeader={rolesTableHeader}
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
                    showUpdateAdminForm={canEditRole ? showUpdateAdminForm : undefined}
                    showDeleteAdminForm={canDeleteRole ? showDeleteAdminForm : undefined}
                    showViewAdminForm={canViewRole ? showViewAdminForm : undefined}
                />
            </div>
            {showAddRoleForm && (
                <AddNewRole
                    setShowAddRoleForm={setShowAddRoleForm}
                    onAddSuccess={() => fetchRoles(false)}
                />
            )}

            {showViewRoleForm && viewRoleId != null && (
                <ViewAllRoleById
                    id={viewRoleId}
                    setShowViewRole={(show) => {
                        setShowViewRoleForm(show);
                        if (!show) setViewRoleId(null);
                    }}
                />
            )}

            {showUpdateRoleForm && updateRoleId != null && (
                <AssignPermission
                    roleId={updateRoleId}
                    setShowAssignPermission={(show) => {
                        setShowUpdateRoleForm(show);
                        if (!show) setUpdateRoleId(null);
                    }}
                    onSuccess={() => fetchRoles(false)}
                />
            )}
        </div>
    );
};

export default RoleList;
