"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import { toast } from "react-toastify";
import { getListOfBanners, deleteBanner } from "@/lib/api/BannerManagement";
import ConfirmAlert from "@/components/Slice/UI/ConfirmAlert";
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import DatatableFilter from "@/components/Slice/UI/DatatableFilter";
import FetchBanner from "./FetchBanner";
import EditBanner from "./EditBanner";
import AddNewBanner from "./AddNewBanner";

const transformBannersData = (bannersData: any[]) => {
    return bannersData.map((banner: any) => ({
        id: banner.id,
        name: `Banner #${banner.id}`,
        image: banner.image,
        status: banner.status === true ? "active" : "inactive",
        date: banner.createdAt,
    }));
};

export default function ListOfBanner() {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewBanner = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "banner:read"), [userPermissions]);
    const canEditBanner = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "banner:update"), [userPermissions]);
    const canDeleteBanner = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "banner:delete"), [userPermissions]);

    const [loading, setLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [allBanners, setAllBanners] = useState<any[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [viewBannerId, setViewBannerId] = useState<number | null>(null);
    const [editBannerId, setEditBannerId] = useState<number | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteBannerId, setDeleteBannerId] = useState<number | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const isFetchingRef = useRef(false);
    const hasInitialFetchRef = useRef(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [statusOptions] = useState([
        { value: 'all', label: 'All' },
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ]);

    const filteredData = useMemo(() => {
        let result = allBanners;
        const term = (searchTerm || '').trim().toLowerCase();
        if (term) {
            result = result.filter(
                (b) =>
                    String(b.name || '').toLowerCase().includes(term) ||
                    String(b.id).toLowerCase().includes(term)
            );
        }
        if (statusFilter && statusFilter !== 'all') {
            result = result.filter((b) => (b.status || '').toLowerCase() === statusFilter.toLowerCase());
        }
        if (dateFrom) {
            const from = new Date(dateFrom);
            from.setHours(0, 0, 0, 0);
            result = result.filter((b) => b.date && new Date(b.date) >= from);
        }
        if (dateTo) {
            const to = new Date(dateTo);
            to.setHours(23, 59, 59, 999);
            result = result.filter((b) => b.date && new Date(b.date) <= to);
        }
        return result;
    }, [allBanners, searchTerm, statusFilter, dateFrom, dateTo]);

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

    const showDeleteAdminForm = (id: number) => {
        if (!token) {
            toast.error("Please login to delete banner");
            return;
        }
        setDeleteBannerId(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (!token || deleteBannerId == null) return;
        setDeleteLoading(true);
        try {
            const response = await deleteBanner(token, String(deleteBannerId));
            if (response.status === 200) {
                toast.success("Banner deleted successfully");
                setShowDeleteConfirm(false);
                setDeleteBannerId(null);
                fetchBanners();
            } else {
                toast.error(response.data?.message ?? "Failed to delete banner");
            }
        } catch (error: any) {
            console.error("Error deleting banner:", error);
            toast.error(error.response?.data?.message ?? "Failed to delete banner");
        } finally {
            setDeleteLoading(false);
        }
    };

    const fetchBanners = useCallback(async () => {
        if (!token || isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const response = await getListOfBanners(token as string);
            if (response.status === 200) {
                const bannersData = response.data.responseData ?? [];
                const transformed = transformBannersData(Array.isArray(bannersData) ? bannersData : []);
                setAllBanners(transformed);
                if (!hasInitialFetchRef.current) {
                    hasInitialFetchRef.current = true;
                    toast.success(response.data.message ?? "Banners fetched successfully");
                }
            } else {
                toast.error(response.data?.message ?? "Failed to fetch banners");
            }
        } catch (error) {
            console.error("Error fetching banners:", error);
            toast.error("Failed to fetch banners");
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    }, [token]);

    useEffect(() => {
        if (token && !hasInitialFetchRef.current) {
            fetchBanners();
        }
    }, [token, fetchBanners]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, dateFrom, dateTo]);
    const bannersTableHeader = [
        { label: "ID", key: "id" },
        { label: "Name", key: "name" },
        { label: "Image", key: "image" },
        { label: "Date", key: "date", width: "150px" },
        { label: "Status", key: "status" },
        { label: "Action", key: "action" },
    ];

    const totalPagesBanner = useMemo(
        () => Math.max(1, Math.ceil(filteredData.length / itemsPerPage)),
        [filteredData.length, itemsPerPage]
    );
    const startIndexBanner = (currentPage - 1) * itemsPerPage;
    const endIndexBanner = startIndexBanner + itemsPerPage;
    const currentDataBanner = useMemo(
        () => filteredData.slice(startIndexBanner, endIndexBanner),
        [filteredData, startIndexBanner, endIndexBanner]
    );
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
                data={allBanners}
                clearFilters={clearFilters}
            />
            <div 
                className="bg-white rounded-xl overflow-hidden"
                style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >
                <DataTableHeaderActions
                    selectedItems={selectedItems}
                    setShowAddModal={setShowAddModal}
                    title="All Banners"
                    description="Banners"
                    exportButton={false}
                    addButtonText="Add New Banner"
                />

                <DynamicTableContent
                    tableHeader={bannersTableHeader}
                    selectedItems={selectedItems}
                    currentData={currentDataBanner}
                    handleSelectAll={handleSelectAll}
                    handleSelectItem={handleSelectItem}
                    getStatusIcon={getStatusIcon}
                    getStatusColor={getStatusColor}
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={setItemsPerPage}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPagesBanner}
                    startIndex={startIndexBanner}
                    endIndex={endIndexBanner}
                    filteredData={filteredData}
                    showUpdateAdminForm={canEditBanner ? (id) => setEditBannerId(id) : undefined}
                    showDeleteAdminForm={canDeleteBanner ? showDeleteAdminForm : undefined}
                    showViewAdminForm={canViewBanner ? (id) => setViewBannerId(id) : undefined}
                />
            {showAddModal && (
                <AddNewBanner
                    setShowAddForm={setShowAddModal}
                    onAddSuccess={fetchBanners}
                />
            )}
            {viewBannerId != null && (
                <FetchBanner
                    bannerId={viewBannerId}
                    setShowViewForm={(show) => !show && setViewBannerId(null)}
                />
            )}
            {editBannerId != null && (
                <EditBanner
                    bannerId={editBannerId}
                    setShowEditForm={(show) => !show && setEditBannerId(null)}
                    onUpdateSuccess={fetchBanners}
                />
            )}
            <ConfirmAlert
                open={showDeleteConfirm}
                onClose={() => { setShowDeleteConfirm(false); setDeleteBannerId(null); }}
                title="Delete banner?"
                message="Are you sure you want to delete this banner? This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={handleConfirmDelete}
                variant="danger"
                loading={deleteLoading}
            />
        </div>
        </div>
    );
}