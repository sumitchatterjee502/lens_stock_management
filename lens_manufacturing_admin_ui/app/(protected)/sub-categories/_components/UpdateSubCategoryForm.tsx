import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { addSubCategorySchema, AddSubCategorySchema } from "../_schemas/AddSubCategory.schemas";
import { updateSubCategory } from "@/lib/api/SubCategories";
import { toast } from "react-toastify";
import { getSubCategoryById } from "@/lib/api/SubCategories";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { getListOfCoatings } from "@/lib/api/Coating";

const UpdateSubCategoryForm = ({ id, setShowUpdateSubCategoryForm, onUpdateSuccess }: { id: number, setShowUpdateSubCategoryForm: (show: boolean) => void, onUpdateSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [subCategoryData, setSubCategoryData] = useState<any>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [coatings, setCoatings] = useState<any[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset } = useForm<AddSubCategorySchema>({
        resolver: yupResolver(addSubCategorySchema),
        defaultValues: {
            name: '',
            code: '',
            category_id: 0,
            coating_id: 0,
            status: 1,
        },
    });
    const handleUpdateSubCategory = async (data: AddSubCategorySchema) => {
        console.log('data', data);
        try {
            const payload = {
                name: data.name,
                code: data.code,
                categoryId: data.category_id,
                coatingId: data.coating_id,
                status: data.status,
            }
            const response = await updateSubCategory(id, payload, token as string);
            if (response.status === 200) {
                toast.success('Sub category updated successfully');
                setShowUpdateSubCategoryForm(false);
                onUpdateSuccess?.();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error updating sub category:', error);
            toast.error('Failed to update sub category');
        } finally {
            setIsSubmitting(false);
        }
    }
    const getSubCategoryByIdData = async () => {
        try {
            const data = await getSubCategoryById(id, token as string);
            setSubCategoryData(data);
        } catch (error) {
            console.error('Error getting sub category by id:', error);
            toast.error('Failed to get sub category by id');
        }
    };
    const fetchCategoriesAndCoatings = async () => {
        if (!token) return;
        try {
            const [categoriesRes, coatingsRes] = await Promise.all([
                getListOfCategories(token),
                getListOfCoatings(token),
            ]);
            if (categoriesRes.status === 200) setCategories(categoriesRes.data.responseData ?? []);
            if (coatingsRes.status === 200) setCoatings(coatingsRes.data.responseData ?? []);
        } catch (e) {
            console.error('Error fetching categories/coatings:', e);
        }
    };

    // Reset form when subcategory data is loaded (so we have values to prefill)
    useEffect(() => {
        if (id == null || id === undefined || Number.isNaN(Number(id))) return;
        getSubCategoryByIdData();
        fetchCategoriesAndCoatings();
    }, [id]);

    // Re-apply form values when both subcategory data AND dropdown options are ready.
    // This fixes the second-time-open case where options load after reset, so selects show the right value.
    useEffect(() => {
        if (!subCategoryData) return;
        const statusValue = subCategoryData.status === true ? 1 : subCategoryData.status === false ? 2 : 1;
        reset({
            name: subCategoryData.name ?? '',
            code: subCategoryData.code ?? '',
            category_id: subCategoryData.categoryId ?? subCategoryData.category?.id ?? 0,
            coating_id: subCategoryData.coatingId ?? subCategoryData.coating?.id ?? 0,
            status: statusValue,
        });
    }, [subCategoryData, categories, coatings, reset]);
    return (
        <PopupContainer>
            <PopupHeader title="Update Sub Category" onClose={setShowUpdateSubCategoryForm} />
            <div className="p-6">
                <form onSubmit={handleSubmit(handleUpdateSubCategory)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Name
                            </label>
                            <input type="text" {...register('name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Code
                            </label>
                            <input type="text" {...register('code')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                            {errors.code && <p className="text-red-500 text-sm">{errors.code.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category
                            </label>
                            <select {...register('category_id')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value="">Select Category</option>
                                {Array.isArray(categories) && categories.map((category: any) => (
                                    <option key={category.id} value={category.id}>{category.name}</option>
                                ))}
                            </select>
                            {errors.category_id && <p className="text-red-500 text-sm">{errors.category_id.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Coating
                            </label>
                            <select {...register('coating_id')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value="">Select Coating</option>
                                {Array.isArray(coatings) && coatings.map((coating: any) => (
                                    <option key={coating.id} value={coating.id}>{coating.name}</option>
                                ))}
                            </select>
                            {errors.coating_id && <p className="text-red-500 text-sm">{errors.coating_id.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select {...register('status')}  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value={1}>Active</option>
                                <option value={2}>Inactive</option>
                            </select>
                            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex items-center justify-end space-x-3">
                        <button type="button" onClick={() => setShowUpdateSubCategoryForm(false)} className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                'Update Record'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    )
}

export default UpdateSubCategoryForm;   