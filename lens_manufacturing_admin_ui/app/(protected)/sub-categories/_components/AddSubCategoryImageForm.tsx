"use client";
import { useState } from "react";
import { toast } from "react-toastify";
import { addSubCategoryImage } from "@/lib/api/SubCategories";
import { Loader2 } from "lucide-react";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";

const AddSubCategoryImageForm = ({
    subCategoryId,
    onClose,
    onSuccess,
}: {
    subCategoryId: number;
    onClose: () => void;
    onSuccess?: () => void;
}) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [image, setImage] = useState<File | null>(null);
    const [isPrimary, setIsPrimary] = useState<string>('false');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageError, setImageError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setImageError('');
        if (!image) {
            setImageError('Image is required');
            return;
        }
        if (!token) {
            toast.error('Not authenticated');
            return;
        }
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('subCategoryId', subCategoryId.toString());
            formData.append('isPrimary', isPrimary);
            formData.append('sortOrder', '1');
            formData.append('status', 'true');
            formData.append('image', image);
            const response = await addSubCategoryImage(formData, token);
            if (response.status === 200 || response.status === 201) {
                toast.success('Image added successfully');
                onClose();
                onSuccess?.();
            } else {
                toast.error((response as any)?.data?.message || 'Failed to add image');
            }
        } catch (error) {
            console.error('Error adding sub category image:', error);
            toast.error('Failed to add image');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-[#6783914d] flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
                <PopupHeader title="Add more images" onClose={onClose} />
                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Image <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    setImage(file || null);
                                    setImageError('');
                                }}
                            />
                            {imageError && <p className="text-red-500 text-sm mt-1">{imageError}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Is Primary
                            </label>
                            <select
                                value={isPrimary}
                                onChange={(e) => setIsPrimary(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            >
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                            </select>
                        </div>
                        <div className="flex items-center justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70"
                                style={{ boxShadow: '0 4px 15px #667eea4d' }}
                            >
                                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin inline-block" /> : 'Upload'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddSubCategoryImageForm;