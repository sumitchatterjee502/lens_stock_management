import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import PopupContainer from "@/components/Slice/popup/PopupContainer"
import PopupHeader from "@/components/Slice/popup/PopupHeader"
import { useForm } from "react-hook-form"
import { addNewCategorySchema, AddNewCategorySchema } from "../_schemas/AddNewCategory.schemas";
import { yupResolver } from "@hookform/resolvers/yup";
import { getCategoryData, updateCategoryData } from "@/lib/api/CategoryManagement";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";

function getFile(value: unknown): File | null {
    if (!value) return null;
    if (value instanceof File) return value;
    const list = value as FileList | undefined;
    const file = list?.[0];
    return file instanceof File ? file : null;
}

const UpdateCategoryForm = ({ id, setShowUpdateCategoryForm, onUpdateSuccess }: { id: number, setShowUpdateCategoryForm: (show: boolean) => void, onUpdateSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [categoryData, setCategoryData] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset } = useForm<AddNewCategorySchema>({
        resolver: yupResolver(addNewCategorySchema),
        defaultValues: {
            name: '',
            code: '',
            image: undefined,
            status: 1,
        },
    });

    const handleUpdateCategory = async (data: AddNewCategorySchema) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('code', data.code ?? '');
        formData.append('status', String(data.status));

        const file = getFile(data.image);
        if (file) {
            formData.append('image', file);
        }

        setIsSubmitting(true);
        try {
            const response = await updateCategoryData(id, formData, token as string);
            if (response.status === 200) {
                toast.success('Category updated successfully');
                setShowUpdateCategoryForm(false);
                onUpdateSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? 'Failed to update category');
            }
        } catch (error) {
            console.error('Error updating category:', error);
            toast.error('Failed to update category');
        } finally {
            setIsSubmitting(false);
        }
    }

    const fetchCategoryData = async () => {
        if (!token) return;
        try {
            const response = await getCategoryData(id, token);
            if (response.status === 200) {
                const data = response.data.responseData;
                setCategoryData(data);
                reset({
                    name: data.name || '',
                    code: data.code || '',
                    image: undefined, // Don't set file input value
                    status: data.status === true ? 1 : data.status === false ? 2 : Number(data.status) || 1,
                });
            } else {
                toast.error((response.data as { message?: string })?.message ?? 'Failed to fetch category data');
                setShowUpdateCategoryForm(false);
            }
        } catch (error) {
            console.error('Error fetching category data:', error);
            toast.error('Failed to fetch category data');
            setShowUpdateCategoryForm(false);
        }
    };

    useEffect(() => {
        
        fetchCategoryData();
    }, [id, token, reset]);

    return (
        <PopupContainer>
            <PopupHeader title="Update Category" onClose={setShowUpdateCategoryForm} />
            <div className="p-6">
                <form onSubmit={handleSubmit(handleUpdateCategory)} className="space-y-4">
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
                                Image
                            </label>
                            <input type="file" {...register('image')} accept="image/*" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                            {errors.image && <p className="text-red-500 text-sm">{errors.image.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value={1}>Active</option>
                                <option value={2}>Inactive</option>
                                <option value={3}>Pending</option>
                            </select>
                            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex items-center justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setShowUpdateCategoryForm(false)}
                            disabled={isSubmitting}
                            className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[140px]"
                            style={{ boxShadow: '0 4px 15px #667eea4d' }}
                        >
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

export default UpdateCategoryForm;