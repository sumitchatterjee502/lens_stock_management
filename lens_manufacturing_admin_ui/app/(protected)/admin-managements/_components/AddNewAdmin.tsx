"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { yupResolver } from "@hookform/resolvers/yup";
import { addNewAdminSchema, AddNewAdminSchema } from "../_schemas/AddNewAdmin.schemas";
import { useForm } from "react-hook-form";
import { payload as AddNewAdminPayload, createAdminManagement } from "@/lib/api/AdminManagement";
import { getListOfRoles } from "@/lib/api/RoleManagements";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";


type Role = { id: number; name?: string; roleName?: string };

const AddNewAdmin = ({ setShowAddModal, onAddSuccess }: { setShowAddModal: (show: boolean) => void, onAddSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [roles, setRoles] = useState<Role[]>([]);

    useEffect(() => {
        if (!token) return;
        const fetchRoles = async () => {
            try {
                const response = await getListOfRoles(token);
                if (response.status !== 200) return;
                const data = response.data?.responseData ?? response.data;
                setRoles(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error('Error fetching roles:', error);
                toast.error('Failed to load roles');
            }
        };
        fetchRoles();
    }, [token]);
    const { register, handleSubmit, formState: { errors } } = useForm<AddNewAdminSchema>({
        resolver: yupResolver(addNewAdminSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            role: '',
            status: '1',
        },
    });
    const handleAddNewRecord = async (formData: AddNewAdminSchema) => {
        const payload: AddNewAdminPayload = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            roleIds: [Number(formData.role)],
            isActive: Number(formData.status),
        }
        setIsSubmitting(true);
        try {
            const response = await createAdminManagement(payload, token as string);
            console.log('response', response);
            if (response.status === 200) {
                toast.success('Admin added successfully');
                setShowAddModal(false);
                onAddSuccess?.();
            } else {
                toast.error(response.data?.message ?? 'Failed to add admin');
            }
        } catch (error) {
            console.error('Error adding admin:', error);
            toast.error('Failed to add admin');
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <>
            <div className="p-6">
                <form onSubmit={handleSubmit(handleAddNewRecord)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                First Name
                            </label>
                            <input
                                type="text"
                                {...register('firstName')}
                                placeholder="Enter first name"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                            {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Last Name
                            </label>
                            <input
                                type="text"
                                {...register('lastName')}
                                placeholder="Enter last name"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                            {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                {...register('email')}
                                placeholder="Enter email"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Role
                            </label>
                            <select {...register('role')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value="">Select role</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.id}>
                                        {role.name ?? role.roleName ?? `Role ${role.id}`}
                                    </option>
                                ))}
                            </select>
                            {errors.role && <p className="text-red-500 text-sm">{errors.role.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value="1">Active</option>
                                <option value="3">Pending</option>
                                <option value="2">Inactive</option>
                            </select>
                            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setShowAddModal(false)}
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
                                'Add Record'
                            )}
                        </button>
                    </div>
                </form>

            </div>
        </>
    )
}

export default AddNewAdmin;