"use client";

import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { getBannerById } from "@/lib/api/BannerManagement";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";

export default function FetchBanner({
    bannerId,
    setShowViewForm,
}: {
    bannerId: number | null;
    setShowViewForm: (show: boolean) => void;
}) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [banner, setBanner] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token || bannerId == null) return;
        setLoading(true);
        setError(null);
        getBannerById(token, bannerId)
            .then((res) => {
                if (res.status === 200 && res.data?.responseData) {
                    setBanner(res.data.responseData);
                } else {
                    setError("Failed to load banner");
                }
            })
            .catch((err) => {
                console.error("Error fetching banner:", err);
                setError(err.response?.data?.message ?? "Failed to load banner");
                toast.error("Failed to load banner details");
            })
            .finally(() => setLoading(false));
    }, [token, bannerId]);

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

    if (bannerId == null) return null;

    const imageUrl = banner?.image
        ? banner.image.startsWith("http")
            ? banner.image
            : `${process.env.NEXT_PUBLIC_API_URL ?? ""}${banner.image}`
        : "";

    return (
        <PopupContainer>
            <PopupHeader title="Banner Details" onClose={setShowViewForm} />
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
                ) : banner ? (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-1">Image</h3>
                            {imageUrl ? (
                                <div className="rounded-lg border border-gray-200 overflow-hidden bg-gray-50">
                                    <img
                                        src={imageUrl}
                                        alt={`Banner #${banner.id}`}
                                        className="w-full max-h-[320px] object-contain"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect fill='%23f3f4f6' width='400' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='14'%3ENo image%3C/text%3E%3C/svg%3E";
                                        }}
                                    />
                                </div>
                            ) : (
                                <span className="text-sm text-gray-500">No image</span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full border ${GetStatusColor(banner.status === true ? "active" : "inactive")}`}
                                >
                                    {GetStatusIcon(banner.status === true ? "active" : "inactive")}
                                    <span className="capitalize">{banner.status === true ? "Active" : "Inactive"}</span>
                                </span>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Created</h3>
                                <p className="text-sm text-gray-900">{formatDate(banner.createdAt)}</p>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-500 mb-1">Updated</h3>
                                <p className="text-sm text-gray-900">{formatDate(banner.updatedAt)}</p>
                            </div>
                            {banner.creator && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-1">Created by</h3>
                                    <p className="text-sm text-gray-900">{banner.creator.email ?? "-"}</p>
                                </div>
                            )}
                            {banner.updater && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-1">Updated by</h3>
                                    <p className="text-sm text-gray-900">{banner.updater.email ?? "-"}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end pt-4">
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
