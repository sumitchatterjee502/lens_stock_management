"use client";

import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { getOrderById } from "@/lib/api/OrderManagement";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";

export default function ViewOrder({
    orderId,
    setShowViewForm,
}: {
    orderId: number | null;
    setShowViewForm: (show: boolean) => void;
}) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token || orderId == null) return;
        setLoading(true);
        setError(null);
        getOrderById(token, orderId)
            .then((res) => {
                if (res.status === 200 && res.data?.responseData) {
                    setOrder(res.data.responseData);
                } else {
                    setError("Failed to load order");
                }
            })
            .catch((err) => {
                console.error("Error fetching order:", err);
                setError(err.response?.data?.message ?? "Failed to load order");
                toast.error("Failed to load order details");
            })
            .finally(() => setLoading(false));
    }, [token, orderId]);

    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (orderId == null) return null;

    const userName = order?.user
        ? [order.user.firstname, order.user.lastname].filter(Boolean).join(" ").trim() || "-"
        : "-";
    const statusLabel = order?.status === 1 || order?.status === true ? "active" : "inactive";

    return (
        <PopupContainer>
            <PopupHeader title="Order Details" onClose={setShowViewForm} />
            <div className="p-6 max-h-[85vh] overflow-y-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#667eea]" />
                    </div>
                ) : error ? (
                    <div className="py-6 text-center text-gray-600">
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={() => setShowViewForm(false)}
                            className="mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            Close
                        </button>
                    </div>
                ) : order ? (
                    <div className="space-y-6">
                        {/* Order header */}
                        <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3">Order summary</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                <div>
                                    <span className="text-gray-500">Order No</span>
                                    <p className="font-medium text-gray-900">{order.orderNo ?? "-"}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Status</span>
                                    <p className="mt-0.5">
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${GetStatusColor(statusLabel)}`}>
                                            {GetStatusIcon(statusLabel)}
                                            <span className="capitalize">{statusLabel}</span>
                                        </span>
                                    </p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Total items</span>
                                    <p className="font-medium text-gray-900">{order.totalNoItem ?? 0}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Total price</span>
                                    <p className="font-medium text-gray-900">{order.totalPrice != null ? `$${order.totalPrice}` : "-"}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Created</span>
                                    <p className="font-medium text-gray-900">{formatDate(order.createdAt)}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Updated</span>
                                    <p className="font-medium text-gray-900">{formatDate(order.updatedAt)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Customer */}
                        {order.user && (
                            <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">Customer</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-gray-500">Name</span>
                                        <p className="font-medium text-gray-900">{userName}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Email</span>
                                        <p className="font-medium text-gray-900">{order.user.email ?? "-"}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Phone</span>
                                        <p className="font-medium text-gray-900">{order.user.phone ?? "-"}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Order details (line items) */}
                        {order.orderDetails && order.orderDetails.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-700">Order details</h3>
                                {order.orderDetails.map((detail: any, idx: number) => (
                                    <div key={detail.id ?? idx} className="rounded-xl border border-gray-200 overflow-hidden">
                                        <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                                            <span className="text-sm font-medium text-gray-700">
                                                {detail.subCategory?.name ?? "Sub category"} ({detail.subCategory?.code ?? ""}) · Qty: {detail.qty} · Price: ${detail.price ?? "-"}
                                            </span>
                                        </div>
                                        <div className="p-4 space-y-3">
                                            {detail.orderProducts && detail.orderProducts.length > 0 && (
                                                <div className="space-y-2">
                                                    <p className="text-xs font-medium text-gray-500 uppercase">Products</p>
                                                    <ul className="space-y-2">
                                                        {detail.orderProducts.map((op: any) => (
                                                            <li key={op.id} className="text-sm flex flex-wrap gap-x-4 gap-y-1 border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                                                                <span className="font-medium">{op.product?.name ?? op.product?.skuName ?? "-"}</span>
                                                                <span className="text-gray-500">Eye: {op.eyeType ?? "-"}</span>
                                                                <span className="text-gray-500">SPH: {op.sph ?? "-"} CYL: {op.cyl ?? "-"} ADD: {op.add ?? "-"} AXIS: {op.axis ?? "-"}</span>
                                                                <span className="text-gray-500">Qty: {op.qty} × ${op.itemPrice ?? "-"}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            {detail.priceBreakdown && (
                                                <div className="text-sm border-t border-gray-200 pt-3 mt-3">
                                                    <p className="text-xs font-medium text-gray-500 uppercase mb-2">Price breakdown</p>
                                                    {detail.priceBreakdown.rightEye && (
                                                        <p className="text-gray-600">Right eye subtotal: ${detail.priceBreakdown.rightEye.subtotal ?? "-"}</p>
                                                    )}
                                                    {detail.priceBreakdown.leftEye && (
                                                        <p className="text-gray-600">Left eye subtotal: ${detail.priceBreakdown.leftEye.subtotal ?? "-"}</p>
                                                    )}
                                                    <p className="font-medium text-gray-900 mt-1">Detail total: ${detail.priceBreakdown.detailTotal ?? "-"}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => setShowViewForm(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>
        </PopupContainer>
    );
}
