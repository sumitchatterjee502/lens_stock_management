"use client";

import { useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { addNewPermissionSchema, AddNewPermissionSchema } from "../_schemas/AddNewPermission.schemas";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { addNewPermission, AddNewPermissionPayload } from "@/lib/api/PermissionManagements";
const AddNewPermission = ({ setShowAddPermissionForm, onAddSuccess }: { setShowAddPermissionForm: (show: boolean) => void; onAddSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<AddNewPermissionSchema>({
        resolver: yupResolver(addNewPermissionSchema),
        defaultValues: {
            name: '',
            description: '',
            type: 'create',
        },
    });
    const handleAddNewPermission = async (data: AddNewPermissionSchema) => {
        console.log('data', data);
        setIsSubmitting(true);
        try {
            const payload: AddNewPermissionPayload = {
                name: data.name as string,
                module: data.name as string,
                action: data.type as string,
                description: data.description as string,
            }
            
            const response = await addNewPermission(token as string, payload);
            console.log('response', response);
            if (response.status === 200) {
                toast.success('Permission added successfully');
                setShowAddPermissionForm(false);
                onAddSuccess?.();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error adding permission:', error);
            toast.error('Failed to add permission');
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <PopupContainer>
            <PopupHeader title="Add New Permission" onClose={setShowAddPermissionForm} />
            <div className="p-6">
                <form onSubmit={handleSubmit(handleAddNewPermission)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Module Name
                                </label>
                                <input type="text" {...register('name')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                                {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Module type
                                </label>
                                <select {...register('type')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                    <option value="create">Create</option>
                                    <option value="update">Update</option>
                                    <option value="delete">Delete</option>
                                    <option value="read">Read</option>
                                </select>
                                {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Module Description
                                </label>
                                <textarea {...register('description')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent" />
                                {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                            </div>
                        </div>
                    <div className="flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setShowAddPermissionForm(false)} 
                            className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                'Add Permission'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    );
}

export default AddNewPermission;