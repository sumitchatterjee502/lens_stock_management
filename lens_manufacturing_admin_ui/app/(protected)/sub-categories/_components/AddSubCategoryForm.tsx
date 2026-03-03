"use client";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { addSubCategorySchema, AddSubCategorySchema } from "../_schemas/AddSubCategory.schemas";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { toast } from "react-toastify";
import { createSubCategory } from "@/lib/api/SubCategories";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { getListOfCoatings } from "@/lib/api/Coating";
import { Loader2 } from "lucide-react";

export default function AddSubCategoryForm({ setShowAddSubCategoryForm, onAddSuccess }: { setShowAddSubCategoryForm: (show: boolean) => void; onAddSuccess?: () => void }) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [coatings, setCoatings] = useState<any[]>([]);
    const { register, handleSubmit, formState: { errors } } = useForm<AddSubCategorySchema>({
        resolver: yupResolver(addSubCategorySchema),
        defaultValues: {
            name: '',
            status: 1,
        },
    });
    const handleAddSubCategory = async (data: AddSubCategorySchema) => {
        setIsSubmitting(true);
        try {
            const payload = {
                name: data.name,
                code: data.code,
                categoryId: data.category_id,
                coatingId: data.coating_id,
                status: data.status,
            }
            const response = await createSubCategory(payload, token as string);
            if (response.status === 200) {
                toast.success('Sub category added successfully');
                setShowAddSubCategoryForm(false);
                onAddSuccess?.();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error adding sub category:', error);
            toast.error('Failed to add sub category');
        } finally {
            setIsSubmitting(false);
        }
    }

    const getCategories = async () => {
        if (!token) {
            return;
        }
        const response = await getListOfCategories(token);
        console.log('response', response);
        if (response.status === 200) {
            setCategories(response.data.responseData);
        }
    }

    const getCoatings = async () => {
        if (!token) {
            return;
        }
        const response = await getListOfCoatings(token);
        console.log('response', response);
        if (response.status === 200) {
            setCoatings(response.data.responseData);
        }
    }
    useEffect(() => {
        getCategories();
        getCoatings();
    }, []);
    return (
        <PopupContainer>
            <PopupHeader title="Add Sub Category" onClose={() => setShowAddSubCategoryForm(false)} />
            <div className="p-6">
            <form onSubmit={handleSubmit(handleAddSubCategory)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Sub Category Name</label>
                        <input type="text" {...register('name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                        {errors.name && <p className="text-red-500">{errors.name.message}</p>}
                    </div>

                    <div>
                        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">Sub Category Code</label>
                        <input type="text" {...register('code')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                        {errors.code && <p className="text-red-500">{errors.code.message}</p>}
                    </div>
                
                    <div>
                        <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-2">Select Category</label>
                        <select {...register('category_id')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                            <option value="">Select Category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                        </select>
                        {errors.category_id && <p className="text-red-500">{errors.category_id.message}</p>}
                    </div>
                
                    <div>
                        <label htmlFor="coating_id" className="block text-sm font-medium text-gray-700 mb-2">Select Coating</label>
                        <select {...register('coating_id')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                            <option value="">Select Coating</option>
                            {coatings.map((coating) => (
                                <option key={coating.id} value={coating.id}>{coating.name}</option>
                            ))}
                        </select>
                        {errors.coating_id && <p className="text-red-500">{errors.coating_id.message}</p>}
                    </div>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                            <option value="1">Active</option>
                            <option value="2">Inactive</option>
                        </select>
                        {errors.status && <p className="text-red-500">{errors.status.message}</p>}
                    </div>

                    {/* <div>
                        <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-2">Images</label>
                        <input type="file" {...register('images')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                        {errors.images && <p className="text-red-500">{errors.images.message}</p>}
                    </div> */}
                </div>
                <div className="mt-6 flex items-center justify-end space-x-3">
                    <button type="button" onClick={() => setShowAddSubCategoryForm(false)} className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                'Add Record'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    )
}