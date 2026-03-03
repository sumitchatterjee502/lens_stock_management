import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { getSubCategoryById, deleteSubCategoryImage } from "@/lib/api/SubCategories";
import { toast } from "react-toastify";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";
import AddSubCategoryImageForm from "./AddSubCategoryImageForm";


const ViewSubCategoryDetails = ({ 
    id, 
    setShowViewSubCategoryDetails 
}: { 
    id: number, 
    setShowViewSubCategoryDetails: (show: boolean) => void 
}) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [subCategoryData, setSubCategoryData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showAddImageForm, setShowAddImageForm] = useState(false);
    const [deletingImageId, setDeletingImageId] = useState<number | null>(null);

    const handleRemoveImage = async (imageId: number) => {
        if (!token) return;
        setDeletingImageId(imageId);
        try {
            const response = await deleteSubCategoryImage(imageId, token);
            if (response.status === 200) {
                toast.success('Image removed successfully');
                fetchSubCategoryDetails();
            } else {
                toast.error((response as any)?.data?.message || 'Failed to remove image');
            }
        } catch (error) {
            console.error('Error removing image:', error);
            toast.error('Failed to remove image');
        } finally {
            setDeletingImageId(null);
        }
    };

    const fetchSubCategoryDetails = async () => {
        if (!token || !id) return;
        setLoading(true);
        try {
            const data = await getSubCategoryById(id, token as string);
            setSubCategoryData(data);
        } catch (error) {
            console.error('Error getting sub category details:', error);
            toast.error('Failed to get sub category details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id != null && id !== undefined && !Number.isNaN(Number(id))) {
            fetchSubCategoryDetails();
        }
    }, [id]);

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <PopupContainer>
            <PopupHeader title="Sub Category Details" onClose={setShowViewSubCategoryDetails} />
            <div className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#667eea]" />
                    </div>
                ) : subCategoryData ? (
                    <div className="space-y-6">
                        {/* Basic Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Basic Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        ID
                                    </label>
                                    <p className="text-sm text-gray-900 font-medium">#{subCategoryData.id}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Name
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.name || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Code
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.code || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Status
                                    </label>
                                    <div className="flex items-center">
                                        <span className={`inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium rounded-full border ${GetStatusColor(subCategoryData.status === true ? 'active' : 'inactive')}`}>
                                            {GetStatusIcon(subCategoryData.status === true ? 'active' : 'inactive')}
                                            <span className="capitalize">{subCategoryData.status === true ? 'Active' : 'Inactive'}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Category Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Category Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Category Name
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.category?.name || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Category Code
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.category?.code || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Category ID
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.categoryId || subCategoryData.category?.id || '-'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Coating Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Coating Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Coating Name
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.coating?.name || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Coating Code
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.coating?.code || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Coating ID
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.coatingId || subCategoryData.coating?.id || '-'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Additional Information */}
                        {(subCategoryData.details || subCategoryData.description) && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                    Additional Information
                                </h3>
                                <div className="grid grid-cols-1 gap-4">
                                    {subCategoryData.description && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Description
                                            </label>
                                            <p className="text-sm text-gray-900">{subCategoryData.description}</p>
                                        </div>
                                    )}
                                    {subCategoryData.details && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                Details
                                            </label>
                                            <p className="text-sm text-gray-900">{subCategoryData.details}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Images */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Sub category images
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {subCategoryData.images?.map((image: any, index: number) => (
                                    <div key={image.id ?? index} className="relative">
                                        <img
                                            src={image.image?.startsWith('http') ? image.image : `${process.env.NEXT_PUBLIC_API_URL}${image.image}`}
                                            alt={`Sub Category Image ${index + 1}`}
                                            className="w-full h-32 object-cover rounded-lg border border-gray-200"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="14"%3ENo Image%3C/text%3E%3C/svg%3E';
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => image.id != null && handleRemoveImage(image.id)}
                                            disabled={deletingImageId === image.id}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                                            title="Remove image"
                                        >
                                            {deletingImageId === image.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                ))}
                                <div className="flex items-center justify-center min-h-[8rem] border-2 border-dashed border-gray-200 rounded-lg hover:border-[#667eea] transition-colors">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddImageForm(true)}
                                        className="cursor-pointer flex flex-col items-center gap-2 px-4 py-3 text-gray-500 hover:text-[#667eea] font-medium"
                                    >
                                        <Plus className="w-8 h-8" />
                                        Add more images
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Add more images form modal */}
                        {showAddImageForm && (
                            <AddSubCategoryImageForm
                                subCategoryId={id}
                                onClose={() => setShowAddImageForm(false)}
                                onSuccess={() => {
                                    setShowAddImageForm(false);
                                    fetchSubCategoryDetails();
                                }}
                            />
                        )}

                        {/* Audit Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Audit Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Created By
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.creator?.email || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Created At
                                    </label>
                                    <p className="text-sm text-gray-900">{formatDate(subCategoryData.createdAt)}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Updated By
                                    </label>
                                    <p className="text-sm text-gray-900">{subCategoryData.updater?.email || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">
                                        Updated At
                                    </label>
                                    <p className="text-sm text-gray-900">{formatDate(subCategoryData.updatedAt)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Close Button */}
                        <div className="flex items-center justify-end pt-4 border-t border-gray-200">
                            <button
                                onClick={() => setShowViewSubCategoryDetails(false)}
                                className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all"
                                style={{ boxShadow: '0 4px 15px #667eea4d' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No data available</p>
                    </div>
                )}
            </div>
        </PopupContainer>
    );
};

export default ViewSubCategoryDetails;
