"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import { toast } from "react-toastify";
import { getListOfOrders, deleteOrder } from "@/lib/api/OrderManagement";
import ConfirmAlert from "@/components/Slice/UI/ConfirmAlert";
import ViewOrder from "./ViewOrder";
import DynamicTableContent from "@/components/Slice/UI/DynamicTableContent";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import DatatableFilter from "@/components/Slice/UI/DatatableFilter";

const transformOrdersData = (ordersData: any[]) => {
    return ordersData.map((order: any) => {
        const userName = [order.user?.firstname, order.user?.lastname].filter(Boolean).join(" ").trim() || "-";
        return {
            id: order.id,
            orderNo: order.orderNo ?? "-",
            name: userName,
            email: order.user?.email ?? "-",
            totalNoItem: order.totalNoItem ?? 0,
            totalPrice: order.totalPrice != null ? String(order.totalPrice) : "-",
            date: order.createdAt ?? "-",
            status: order.status === 1 || order.status === true ? "active" : "inactive",
        };
    });
};

export default function ListofOrder() {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canViewOrder = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "order:read"), [userPermissions]);
    const canEditOrder = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "order:update"), [userPermissions]);
    const canDeleteOrder = useMemo(() => userPermissions.some((p: { name: string }) => p.name === "order:delete"), [userPermissions]);

    const [loading, setLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [allOrders, setAllOrders] = useState<any[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [viewOrderId, setViewOrderId] = useState<number | null>(null);
    const [editOrderId, setEditOrderId] = useState<number | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteOrderId, setDeleteOrderId] = useState<number | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const isFetchingRef = useRef(false);
    const hasInitialFetchRef = useRef(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [statusOptions] = useState([
        { value: "all", label: "All" },
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
    ]);

    const filteredData = useMemo(() => {
        let result = allOrders;
        const term = (searchTerm || "").trim().toLowerCase();
        if (term) {
            result = result.filter(
                (o) =>
                    String(o.name || "").toLowerCase().includes(term) ||
                    String(o.orderNo || "").toLowerCase().includes(term) ||
                    String(o.email || "").toLowerCase().includes(term) ||
                    String(o.id).toLowerCase().includes(term)
            );
        }
        if (statusFilter && statusFilter !== "all") {
            result = result.filter((o) => (o.status || "").toLowerCase() === statusFilter.toLowerCase());
        }
        if (dateFrom) {
            const from = new Date(dateFrom);
            from.setHours(0, 0, 0, 0);
            result = result.filter((o) => o.date && new Date(o.date) >= from);
        }
        if (dateTo) {
            const to = new Date(dateTo);
            to.setHours(23, 59, 59, 999);
            result = result.filter((o) => o.date && new Date(o.date) <= to);
        }
        return result;
    }, [allOrders, searchTerm, statusFilter, dateFrom, dateTo]);

    const handleSelectAll = () => {};
    const handleSelectItem = () => {};
    const getStatusIcon = (status: string) => GetStatusIcon(status);
    const getStatusColor = (status: string) => GetStatusColor(status);
    const clearFilters = () => {
        setSearchTerm("");
        setDateFrom("");
        setDateTo("");
        setStatusFilter("all");
        setCurrentPage(1);
    };

    const showDeleteAdminForm = (id: number) => {
        if (!token) {
            toast.error("Please login to delete order");
            return;
        }
        setDeleteOrderId(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (!token || deleteOrderId == null) return;
        setDeleteLoading(true);
        try {
            const response = await deleteOrder(token, deleteOrderId);
            if (response.status === 200) {
                toast.success("Order deleted successfully");
                setShowDeleteConfirm(false);
                setDeleteOrderId(null);
                fetchOrders();
            } else {
                toast.error(response.data?.message ?? "Failed to delete order");
            }
        } catch (error: any) {
            console.error("Error deleting order:", error);
            toast.error(error.response?.data?.message ?? "Failed to delete order");
        } finally {
            setDeleteLoading(false);
        }
    };

    const fetchOrders = useCallback(async () => {
        if (!token || isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const response = await getListOfOrders(token as string);
            if (response.status === 200) {
                const resData = response.data?.responseData;
                const ordersArray = resData?.data ?? (Array.isArray(resData) ? resData : resData?.orders ?? []);
                const transformed = transformOrdersData(Array.isArray(ordersArray) ? ordersArray : []);
                setAllOrders(transformed);
                if (!hasInitialFetchRef.current) {
                    hasInitialFetchRef.current = true;
                    toast.success(response.data?.message ?? "Orders fetched successfully");
                }
            } else {
                toast.error(response.data?.message ?? "Failed to fetch orders");
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            toast.error("Failed to fetch orders");
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    }, [token]);

    useEffect(() => {
        if (token && !hasInitialFetchRef.current) {
            fetchOrders();
        }
    }, [token, fetchOrders]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, dateFrom, dateTo]);

    const ordersTableHeader = [
        { label: "ID", key: "id" },
        { label: "Order No", key: "orderNo", width: "180px" },
        { label: "Customer", key: "name", width: "160px" },
        { label: "Email", key: "email", width: "200px" },
        { label: "Total Items", key: "totalNoItem", width: "100px" },
        { label: "Total Price", key: "totalPrice", width: "120px" },
        { label: "Date", key: "date", width: "150px" },
        { label: "Status", key: "status" },
        { label: "Action", key: "action" },
    ];

    const totalPagesOrders = useMemo(
        () => Math.max(1, Math.ceil(filteredData.length / itemsPerPage)),
        [filteredData.length, itemsPerPage]
    );
    const startIndexOrders = (currentPage - 1) * itemsPerPage;
    const endIndexOrders = startIndexOrders + itemsPerPage;
    const currentDataOrders = useMemo(
        () => filteredData.slice(startIndexOrders, endIndexOrders),
        [filteredData, startIndexOrders, endIndexOrders]
    );

    return (
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: "0 4px 15px #667eea4d" }}>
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
                data={allOrders}
                clearFilters={clearFilters}
            />
            <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: "0 4px 15px #667eea4d" }}>
                <DataTableHeaderActions
                    selectedItems={selectedItems}
                    setShowAddModal={setShowAddModal}
                    title="All Orders"
                    description="Orders"
                    exportButton={false}
                    addButtonText=""
                />

                <DynamicTableContent
                    tableHeader={ordersTableHeader}
                    selectedItems={selectedItems}
                    currentData={currentDataOrders}
                    handleSelectAll={handleSelectAll}
                    handleSelectItem={handleSelectItem}
                    getStatusIcon={getStatusIcon}
                    getStatusColor={getStatusColor}
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={setItemsPerPage}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPagesOrders}
                    startIndex={startIndexOrders}
                    endIndex={endIndexOrders}
                    filteredData={filteredData}
                    showUpdateAdminForm={canEditOrder ? (id) => setEditOrderId(id) : undefined}
                    showDeleteAdminForm={canDeleteOrder ? showDeleteAdminForm : undefined}
                    showViewAdminForm={canViewOrder ? (id) => setViewOrderId(id) : undefined}
                />

                {/* Add modal placeholder - implement AddNewOrder when API exists */}
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl">
                            <h3 className="text-lg font-semibold mb-2">Add New Order</h3>
                            <p className="text-gray-600 mb-4">Add order form can be implemented when API is ready.</p>
                            <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Close</button>
                        </div>
                    </div>
                )}

                {viewOrderId != null && (
                    <ViewOrder
                        orderId={viewOrderId}
                        setShowViewForm={(show) => !show && setViewOrderId(null)}
                    />
                )}
                {editOrderId != null && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white rounded-xl p-6 max-w-md w-full">
                            <h3 className="text-lg font-semibold mb-2">Edit Order</h3>
                            <p className="text-gray-600 mb-4">Edit order form can be implemented when API is ready.</p>
                            <button type="button" onClick={() => setEditOrderId(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Close</button>
                        </div>
                    </div>
                )}

                <ConfirmAlert
                    open={showDeleteConfirm}
                    onClose={() => {
                        setShowDeleteConfirm(false);
                        setDeleteOrderId(null);
                    }}
                    title="Delete order?"
                    message="Are you sure you want to delete this order? This action cannot be undone."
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
