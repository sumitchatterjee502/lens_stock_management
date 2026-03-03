"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { AddNewCoatingSchema, addNewCoatingSchema } from "../_schemas/AddNewCoating.schemas";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { getCoatingData, updateCoating } from "@/lib/api/Coating";

export default function UpdateCoatingForm({ id, setShowUpdateCoatingForm, onUpdateSuccess }: { id: number, setShowUpdateCoatingForm: (show: boolean) => void, onUpdateSuccess?: () => void }) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [coatingData, setCoatingData] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { register, handleSubmit, formState: { errors }, reset } = useForm<AddNewCoatingSchema>({
        resolver: yupResolver(addNewCoatingSchema),
        defaultValues: {
            name: '',
            code: '',
            status: 1,
        },
    });

    const fetchCoatingData = async () => {
        if (!token) return;
        try {
            const response = await getCoatingData(id, token);
            if (response.status === 200) {
                const data = response.data.responseData;
                setCoatingData(data);
                reset({
                    name: data.name || '',
                    code: data.code || '',
                    status: data.status === true ? 1 : data.status === false ? 2 : Number(data.status) || 1,
                });
            } else {
                toast.error((response.data as { message?: string })?.message ?? 'Failed to fetch coating data');
                setShowUpdateCoatingForm(false);
            }
        } catch (error) {
            console.error('Error fetching coating data:', error);
            toast.error('Failed to fetch coating data');
            setShowUpdateCoatingForm(false);
        }
    }

    const handleUpdateCoating = async (data: AddNewCoatingSchema) => {
        setIsSubmitting(true);
        try {
            const response = await updateCoating(id, data, token as string);
            if (response.status === 200) {
                toast.success('Coating updated successfully');
                setShowUpdateCoatingForm(false);
                onUpdateSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? 'Failed to update coating');
            }
        } catch (error) {
            console.error('Error updating coating:', error);
            toast.error('Failed to update coating');
        } finally {
            setIsSubmitting(false);
        }
    }

    useEffect(() => {
        fetchCoatingData();
    }, [id, token, reset]);

    return (
        <PopupContainer>
            <PopupHeader title="Update Coating" onClose={setShowUpdateCoatingForm} />
            <div className="p-6">
                <form onSubmit={handleSubmit(handleUpdateCoating)} className="space-y-4">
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
                                Status
                            </label>
                            <select {...register('status')} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent">
                                <option value={1}>Active</option>
                                <option value={2}>Inactive</option>
                            </select>
                            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
                        </div>
                    </div>
                    <div className="mt-6 flex items-center justify-end space-x-3">
                        <button
                            type="button"
                            onClick={() => setShowUpdateCoatingForm(false)}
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