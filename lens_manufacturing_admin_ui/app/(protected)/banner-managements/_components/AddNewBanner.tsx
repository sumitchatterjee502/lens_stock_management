"use client";

import { useState, useRef } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { createBannerFormData } from "@/lib/api/BannerManagement";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";

export default function AddNewBanner({
    setShowAddForm,
    onAddSuccess,
}: {
    setShowAddForm: (show: boolean) => void;
    onAddSuccess?: () => void;
}) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<number>(1);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!token) {
            toast.error("Please log in to add a banner");
            return;
        }
        const newFile = fileInputRef.current?.files?.[0];
        if (!newFile || newFile.size === 0) {
            toast.error("Please select an image");
            return;
        }

        const formData = new FormData();
        formData.append("image", newFile);
        formData.append("status", String(status));

        setIsSubmitting(true);
        try {
            const response = await createBannerFormData(token, formData);
            if (response.status === 200 || response.status === 201) {
                toast.success("Banner added successfully");
                setShowAddForm(false);
                onAddSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to add banner");
            }
        } catch (err: any) {
            console.error("Error adding banner:", err);
            toast.error(err.response?.data?.message ?? "Failed to add banner");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <PopupContainer>
            <PopupHeader title="Add New Banner" onClose={setShowAddForm} />
            <div className="p-6 max-h-[85vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Image <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={fileInputRef}
                            type="file"
                            name="image"
                            accept="image/*"
                            required
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                        />
                    </div>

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
                            onClick={() => setShowAddForm(false)}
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
                                    Adding...
                                </>
                            ) : (
                                "Add Banner"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    );
}
