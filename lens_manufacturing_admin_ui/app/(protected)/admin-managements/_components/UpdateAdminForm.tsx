'use client';
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import { AddNewAdminSchema, addNewAdminSchema } from "../_schemas/AddNewAdmin.schemas";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { getAdminData, updateAdminData } from "@/lib/api/AdminManagement";
import { getListOfRoles } from "@/lib/api/RoleManagements";
import { toast } from "react-toastify";
import { payload as UpdateAdminPayload } from "@/lib/api/AdminManagement";

type Role = { id: number; name?: string; roleName?: string };

const UpdateAdminForm = ({ id, setShowUpdateAdminFormData, onUpdateSuccess }: { id: number, setShowUpdateAdminFormData: (show: boolean) => void, onUpdateSuccess?: () => void }) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [adminData, setAdminData] = useState<any>(null);
    const [roles, setRoles] = useState<Role[]>([]);

    const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm<AddNewAdminSchema>({
        resolver: yupResolver(addNewAdminSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            role: '',
            status: '1',
        },
    });
    const handleUpdateAdmin = async (formData: AddNewAdminSchema) => {
        console.log('formData', formData);
        const payload: UpdateAdminPayload = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            roleIds: [Number(formData.role)], // Send role as ID (number)
            isActive: Number(formData.status),
        }
        try {
            const response = await updateAdminData(id, payload, token as string);
            if (response.status === 200) {
                toast.success('Admin updated successfully');
                setShowUpdateAdminFormData(false);
                reset();
                // Refresh the admin list after successful update
                if (onUpdateSuccess) {
                    onUpdateSuccess();
                }
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error updating admin:', error);
            toast.error('Failed to update admin');
            reset();
        }
    }

    // Fetch roles list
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

    // Fetch Admin Related Data
    useEffect(() => {
        const fetchAdminData = async () => {
            if (token) {
                const response = await getAdminData(id, token);
                if (response.status === 200) {
                    const data = response.data.responseData;
                    setAdminData(response.data);
                    const roleId = data.roles?.[0]?.id;
                    const roleValue = roleId != null ? String(roleId) : '';
                    reset({
                        firstName: data.firstName || '',
                        lastName: data.lastName || '',
                        email: data.email || '',
                        role: roleValue,
                        status: data.isActive ? '1' : '2',
                    });
                } else {
                    toast.error(response.data.message);
                }
            }
        };
        fetchAdminData();
    }, [id, token, reset]);


    //console.log('adminData', adminData);
    return (
        <>
        <PopupContainer>
            <PopupHeader title="Update Admin Record" onClose={setShowUpdateAdminFormData} />

            <div className="p-6">
                <form onSubmit={handleSubmit(handleUpdateAdmin)} className="space-y-4">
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
                                Email
                            </label>
                            <input
                                type="email"
                                {...register('email')}
                                placeholder="Enter email"
                                disabled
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
                            onClick={() => setShowUpdateAdminFormData(false)}
                            className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all"
                            style={{ boxShadow: '0 4px 15px #667eea4d' }}
                        >
                            Update Record
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
        </>
    )
}

export default UpdateAdminForm;