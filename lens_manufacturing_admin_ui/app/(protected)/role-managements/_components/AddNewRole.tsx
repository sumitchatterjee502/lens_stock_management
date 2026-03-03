"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { addNewRoleSchema, AddNewRoleSchema } from "../_schemas/AddNewRole.schemas";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { addNewRole } from "@/lib/api/RoleManagements";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";

const AddNewRole = ({ setShowAddRoleForm, onAddSuccess }: { setShowAddRoleForm: (show: boolean) => void; onAddSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<AddNewRoleSchema>({
        resolver: yupResolver(addNewRoleSchema),
        defaultValues: {
            name: '',
            description: '',
            isActive: 1,
        },
    });
    const handleAddNewRole = async (data: AddNewRoleSchema) => {
        console.log('data', data);
        setIsSubmitting(true);
        try {
            const response = await addNewRole(token as string, data);
            console.log('response', response);
            if (response.status === 200) {
                toast.success('Role added successfully');
                setShowAddRoleForm(false);
                onAddSuccess?.();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error adding role:', error);
            toast.error('Failed to add role');
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <PopupContainer>
            <PopupHeader title="Add New Role" onClose={setShowAddRoleForm} />
            <div className="p-6">
                <form onSubmit={handleSubmit(handleAddNewRole)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Role Name <span className="text-red-500">*</span>
                            </label>
                            <input type="text" {...register('name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                            {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <input type="text" {...register('description')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                            {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status <span className="text-red-500">*</span>
                            </label>
                            <select {...register('isActive')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value={1}>Active</option>
                                <option value={0}>Inactive</option>
                            </select>
                            {errors.isActive && <p className="text-red-500 text-sm">{errors.isActive.message}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex items-center justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setShowAddRoleForm(false)}
                            className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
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
                                'Add Role'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    )
}

export default AddNewRole;