"use client";

import { useEffect, useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { getRoleById } from "@/lib/api/RoleManagements";
import { toast } from "react-toastify";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";

const ViewAllRoleById = ({
    id,
    setShowViewRole,
}: {
    id: number;
    setShowViewRole: (show: boolean) => void;
}) => {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [roleData, setRoleData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchRoleDetails = async () => {
        if (!token || !id) return;
        setLoading(true);
        try {
            const response = await getRoleById(token, id);
            if (response.status === 200) {
                const data = response.data?.responseData ?? response.data;
                setRoleData(data);
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to get role details");
            }
        } catch (error) {
            console.error("Error getting role details:", error);
            toast.error("Failed to get role details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id != null && id !== undefined && !Number.isNaN(Number(id))) {
            fetchRoleDetails();
        }
    }, [id]);

    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <PopupContainer>
            <PopupHeader title="Role Details" onClose={setShowViewRole} />
            <div className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-[#667eea]" />
                    </div>
                ) : roleData ? (
                    <div className="space-y-6">
                        {/* Basic Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Basic Information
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
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Description</label>
                                    <p className="text-sm text-gray-900">{roleData.description ?? "-"}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                                    <div className="flex items-center">
                                        <span
                                            className={`inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium rounded-full border ${GetStatusColor(roleData.isActive === true ? "active" : "inactive")}`}
                                        >
                                            {GetStatusIcon(roleData.isActive === true ? "active" : "inactive")}
                                            <span className="capitalize">
                                                {roleData.isActive === true ? "Active" : "Inactive"}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Created At</label>
                                    <p className="text-sm text-gray-600">{formatDate(roleData.createdAt)}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Updated At</label>
                                    <p className="text-sm text-gray-600">{formatDate(roleData.updatedAt)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Permissions */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                                Permissions ({roleData.permissions?.length ?? 0})
                            </h3>
                            {roleData.permissions && roleData.permissions.length > 0 ? (
                                <div className="overflow-x-auto rounded-lg border border-gray-200">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50 text-gray-700 uppercase">
                                            <tr>
                                                <th className="px-4 py-3">#</th>
                                                <th className="px-4 py-3">Name</th>
                                                <th className="px-4 py-3">Module</th>
                                                <th className="px-4 py-3">Action</th>
                                                <th className="px-4 py-3">Description</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {roleData.permissions.map((perm: any, index: number) => (
                                                <tr key={perm.id ?? index} className="hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-gray-600">{perm.id}</td>
                                                    <td className="px-4 py-3 font-medium text-gray-900">
                                                        {perm.name ?? "-"}
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">{perm.module ?? "-"}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="px-2 py-0.5 text-xs font-medium rounded bg-blue-100 text-blue-700">
                                                            {perm.action ?? "-"}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        {perm.description ?? "-"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 py-4">No permissions assigned.</p>
                            )}
                        </div>

                        {/* Close Button */}
                        <div className="flex items-center justify-end pt-4 border-t border-gray-200">
                            <button
                                onClick={() => setShowViewRole(false)}
                                className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all"
                                style={{ boxShadow: "0 4px 15px #667eea4d" }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No data available</p>
                    </div>
                )}
            </div>
        </PopupContainer>
    );
};

export default ViewAllRoleById;
