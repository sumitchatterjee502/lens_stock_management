"use client";

import { useEffect, useState, useRef } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { getBannerById, updateBannerFormData } from "@/lib/api/BannerManagement";
import { toast } from "react-toastify";
import { Loader2, Trash2 } from "lucide-react";

export default function EditBanner({
    bannerId,
    setShowEditForm,
    onUpdateSuccess,
}: {
    bannerId: number | null;
    setShowEditForm: (show: boolean) => void;
    onUpdateSuccess?: () => void;
}) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [banner, setBanner] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<number>(1);
    const [removeImage, setRemoveImage] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!token || bannerId == null) return;
        setLoading(true);
        setError(null);
        getBannerById(token, bannerId)
            .then((res) => {
                if (res.status === 200 && res.data?.responseData) {
                    const d = res.data.responseData;
                    setBanner(d);
                    setStatus(d.status === true ? 1 : 0);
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

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!token || bannerId == null) return;
        const formData = new FormData();
        formData.append("status", String(status));

        const newFile = fileInputRef.current?.files?.[0];
        if (removeImage) {
            formData.append("removeImage", "1");
        }
        if (newFile && newFile.size > 0) {
            formData.append("image", newFile);
        }

        setIsSubmitting(true);
        try {
            const response = await updateBannerFormData(token, bannerId, formData);
            if (response.status === 200) {
                toast.success("Banner updated successfully");
                setShowEditForm(false);
                onUpdateSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to update banner");
            }
        } catch (err: any) {
            console.error("Error updating banner:", err);
            toast.error(err.response?.data?.message ?? "Failed to update banner");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (bannerId == null) return null;

    const imageUrl = banner?.image
        ? banner.image.startsWith("http")
            ? banner.image
            : `${process.env.NEXT_PUBLIC_API_URL ?? ""}${banner.image}`
        : "";

    return (
        <PopupContainer>
            <PopupHeader title="Edit Banner" onClose={setShowEditForm} />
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
                            onClick={() => setShowEditForm(false)}
                            className="mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            Close
                        </button>
                    </div>
                ) : banner ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Current image</label>
                            {imageUrl && !removeImage ? (
                                <div className="rounded-lg border border-gray-200 overflow-hidden bg-gray-50 inline-block">
                                    <img
                                        src={imageUrl}
                                        alt={`Banner #${banner.id}`}
                                        className="max-h-40 w-auto object-contain"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect fill='%23f3f4f6' width='200' height='120'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='12'%3ENo image%3C/text%3E%3C/svg%3E";
                                        }}
                                    />
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">No image or image will be removed</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Replace image</label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                name="image"
                                accept="image/*"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                            <p className="text-xs text-gray-500 mt-1">Leave empty to keep current image</p>
                        </div>

                        {/* <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="removeImage"
                                checked={removeImage}
                                onChange={(e) => setRemoveImage(e.target.checked)}
                                className="rounded border-gray-300"
                            />
                            <label htmlFor="removeImage" className="flex items-center gap-1.5 text-sm text-gray-700 cursor-pointer">
                                <Trash2 className="w-4 h-4 text-red-500" />
                                Remove current image
                            </label>
                        </div> */}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(Number(e.target.value))}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent bg-white"
                            >
                                <option value={1}>Active</option>
                                <option value={0}>Inactive</option>
                            </select>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowEditForm(false)}
                                className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                style={{ boxShadow: "0 4px 15px #667eea4d" }}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    "Update Banner"
                                )}
                            </button>
                        </div>
                    </form>
                ) : null}
            </div>
        </PopupContainer>
    );
}
