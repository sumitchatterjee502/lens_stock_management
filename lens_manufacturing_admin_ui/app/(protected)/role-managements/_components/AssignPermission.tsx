"use client";

import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { getRoleById, assignPermissionsToRole } from "@/lib/api/RoleManagements";
import { getPermissions } from "@/lib/api/PermissionManagements";
import { toast } from "react-toastify";

type AssignPermissionProps = {
    roleId: number;
    setShowAssignPermission: (show: boolean) => void;
    onSuccess?: () => void;
};

export default function AssignPermission({
    roleId,
    setShowAssignPermission,
    onSuccess,
}: AssignPermissionProps) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [roleData, setRoleData] = useState<any>(null);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [selectedPermissionIds, setSelectedPermissionIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchRoleAndPermissions = async () => {
        if (!token || !roleId) return;
        setLoading(true);
        try {
            const [roleRes, permRes] = await Promise.all([
                getRoleById(token, roleId),
                getPermissions(token),
            ]);

            if (roleRes.status === 200) {
                const data = roleRes.data?.responseData ?? roleRes.data;
                setRoleData(data);
                const existingIds = (data?.permissions ?? []).map((p: any) => p.id).filter(Boolean);
                setSelectedPermissionIds(existingIds);
            } else {
                toast.error((roleRes.data as { message?: string })?.message ?? "Failed to load role");
            }

            if (permRes.status === 200) {
                const data = permRes.data?.responseData ?? permRes.data;
                const list = Array.isArray(data) ? data : data ? [data] : [];
                setPermissions(list);
            } else {
                toast.error((permRes.data as { message?: string })?.message ?? "Failed to load permissions");
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoleAndPermissions();
    }, [roleId]);

    const togglePermission = (id: number) => {
        setSelectedPermissionIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !roleId) return;
        setIsSubmitting(true);
        try {
            const response = await assignPermissionsToRole(token, roleId, selectedPermissionIds);
            if (response.status === 200) {
                toast.success("Permissions assigned successfully");
                setShowAssignPermission(false);
                onSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to assign permissions");
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to assign permissions");
        } finally {
            setIsSubmitting(false);
        }
    };

    const labelForPermission = (p: any) => {
        const name = p?.name ?? "-";
        const module = p?.module ?? p?.description ?? "Permission";
        return `${name} (${module})`;
    };

    return (
        <PopupContainer>
            <PopupHeader
                title="Assign Permissions"
                onClose={(show) => setShowAssignPermission(show)}
            />
            <div className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#667eea]" />
                    </div>
                ) : roleData ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Role details (prepopulated, read-only) */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Role Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">ID</label>
                                    <p className="text-sm text-gray-900 font-medium">#{roleData.id}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
                                    <p className="text-sm text-gray-900">{roleData.name ?? "-"}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Description</label>
                                    <p className="text-sm text-gray-900">{roleData.description ?? "-"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Permissions dropdown / multi-select - label: name, module permission */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                                Module Permissions
                            </h3>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select permissions to assign to this role
                            </label>
                            <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto bg-gray-50/50">
                                <div className="p-3 space-y-2">
                                    {permissions.length === 0 ? (
                                        <p className="text-sm text-gray-500 py-2">No permissions available.</p>
                                    ) : (
                                        permissions.map((p) => (
                                            <label
                                                key={p.id}
                                                className="flex items-center gap-3 p-2 rounded-lg hover:bg-white cursor-pointer border border-transparent hover:border-gray-200"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedPermissionIds.includes(p.id)}
                                                    onChange={() => togglePermission(p.id)}
                                                    className="rounded border-gray-300 text-[#667eea] focus:ring-[#667eea]"
                                                />
                                                <span className="text-sm text-gray-900">
                                                    {labelForPermission(p)}
                                                </span>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                {selectedPermissionIds.length} permission(s) selected
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={() => setShowAssignPermission(false)}
                                className="cursor-pointer px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[120px]"
                                style={{ boxShadow: "0 4px 15px #667eea4d" }}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Permissions"
                                )}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500">Role not found.</p>
                    </div>
                )}
            </div>
        </PopupContainer>
    );
}
