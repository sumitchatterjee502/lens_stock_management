import { useState } from "react";
import { Loader2 } from "lucide-react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { AddNewCategorySchema, addNewCategorySchema } from "../_schemas/AddNewCategory.schemas";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { toast } from "react-toastify";
import { createCategoryManagement } from "@/lib/api/CategoryManagement";
import { useSession } from "next-auth/react";

function getFile(value: unknown): File | null {
    if (!value) return null;
    if (value instanceof File) return value;
    const list = value as FileList | undefined;
    const file = list?.[0];
    return file instanceof File ? file : null;
}

const AddNewCategoryForm = ({ setShowAddCategoryForm, onAddSuccess }: { setShowAddCategoryForm: (show: boolean) => void; onAddSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<AddNewCategorySchema>({
        resolver: yupResolver(addNewCategorySchema),
        defaultValues: {
            name: '',
            code: '',
            image: undefined,
            status: 1,
        },
    });
    const handleAddNewCategory = async (data: AddNewCategorySchema) => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('code', data.code);
        formData.append('images', data.image as unknown as File);
        formData.append('status', data.status.toString());
        console.log('formData', formData);
        try {
            const response = await createCategoryManagement(formData, token as string);
            if (response.status === 200) {
                toast.success('Category added successfully');
                setShowAddCategoryForm(false);
                onAddSuccess?.();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error adding category:', error);
            toast.error('Failed to add category');
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <>
        <PopupHeader title="Add New Category" onClose={setShowAddCategoryForm} />
         <div className="p-6">
            <form onSubmit={handleSubmit(handleAddNewCategory)} className="space-y-4">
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
                    <button type="button" onClick={() => setShowAddCategoryForm(false)} className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]"
                        style={{ boxShadow: '0 4px 15px #667eea4d' }}
                    >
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
        </>
    )
}

export default AddNewCategoryForm;