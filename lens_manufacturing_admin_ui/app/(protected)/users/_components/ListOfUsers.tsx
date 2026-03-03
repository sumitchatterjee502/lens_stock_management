'use client';
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import { useEffect, useMemo, useState, useRef } from "react";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import { useSession } from "next-auth/react";
import { getListOfUsers } from "@/lib/api/UserManagement";
import { toast } from "react-toastify";
import AddNewUser from "./AddNewUser";

const ListOfUser = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [startIndex, setStartIndex] = useState<number>(0);
    const [endIndex, setEndIndex] = useState<number>(0);
    const [filteredData, setFilteredData] = useState<any[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const isFetchingRef = useRef(false);
    const hasInitialFetchRef = useRef(false);
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions: { id: number; name: string; module: string; action: string }[] = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewUser = useMemo(
        () => userPermissions.some((p) => p.name === "user:read"),
        [userPermissions]
    );
    const canEditUser = useMemo(
        () => userPermissions.some((p) => p.name === "user:update"),
        [userPermissions]
    );
    const canDeleteUser = useMemo(
        () => userPermissions.some((p) => p.name === "user:delete"),
        [userPermissions]
    );

    const handleSelectAll = () => {};
    const handleSelectItem = () => {};

    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
    };
    
    const getStatusColor = (status: string) => {
        return GetStatusColor(status);
    };

    const transformUsersData = (usersData: any[]) => {
        return usersData.map((user: any) => ({
            id: user.id,
            name: `${user.firstname || ''} ${user.lastname || ''}`.trim() || '-',
            firstname: user.firstname || '-',
            lastname: user.lastname || '-',
            email: user.email || '-',
            phone: user.phone || '-',
            profile_image: user.profile_image,
            date: user.createdAt,
            status: user.status === 1 ? 'active' : 'inactive',
        }));
    };

    const fetchUsers = async (page: number = currentPage, limit: number = itemsPerPage) => {
        if (!token || isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const response = await getListOfUsers(token as string, page, limit, 'createdAt', 'DESC');
            if (response.status === 200) {
                const usersData = response.data.responseData?.users || [];
                const pagination = response.data.responseData?.pagination || {};
                
                const transformedUsers = transformUsersData(usersData);
                
                setUsers(transformedUsers);
                setTotalPages(pagination.totalPages || 1);
                setCurrentPage(pagination.page || 1);
                setItemsPerPage(pagination.limit || 10);
                
                const start = ((pagination.page || 1) - 1) * (pagination.limit || 10);
                const end = Math.min(start + transformedUsers.length, pagination.total || 0);
                setStartIndex(start);
                setEndIndex(end);
                setFilteredData(transformedUsers);
                
                if (!hasInitialFetchRef.current) {
                    hasInitialFetchRef.current = true;
                    toast.success(response.data.message || 'Users fetched successfully');
                }
            } else {
                toast.error(response.data.message || 'Failed to fetch users');
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    };

    const usersTableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Name', key: 'name' },
        { label: 'Email', key: 'email', width: '200px' },
        { label: 'Phone', key: 'phone' },
        { label: 'Date', key: 'date', width: '150px' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
    ];

    // Initial fetch - only runs once when token is available
    useEffect(() => {
        if (token && !hasInitialFetchRef.current) {
            fetchUsers(1, 10);
        }
    }, [token]);

    // Handle pagination changes - only runs when page/limit changes after initial load
    useEffect(() => {
        if (!token || !hasInitialFetchRef.current) return;
        fetchUsers(currentPage, itemsPerPage);
    }, [currentPage, itemsPerPage]);

    return (
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
            <DataTableHeaderActions
                selectedItems={selectedItems}
                setShowAddModal={setShowAddModal}
                title="All Users"
                description="Users"  
                exportButton={false}
                addButtonText="Add New User"
            />
            <DynamicTableContent
                tableHeader={usersTableHeader}
                selectedItems={selectedItems}
                currentData={users}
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
                //showViewAdminForm={canViewUser ? () => {} : undefined}
                //showUpdateAdminForm={canEditUser ? () => {} : undefined}
                //showDeleteAdminForm={canDeleteUser ? () => {} : undefined}
            />
            {showAddModal && (
                <AddNewUser
                    setShowAddForm={setShowAddModal}
                    onAddSuccess={() => fetchUsers(currentPage, itemsPerPage)}
                />
            )}
        </div>
    );
};

export default ListOfUser;
