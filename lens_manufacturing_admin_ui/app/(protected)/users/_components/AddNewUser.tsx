"use client";

import { useState } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { registerUser, RegisterUserPayload } from "@/lib/api/UserManagement";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";

export default function AddNewUser({
    setShowAddForm,
    onAddSuccess,
}: {
    setShowAddForm: (show: boolean) => void;
    onAddSuccess?: () => void;
}) {
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<RegisterUserPayload>({
        firstname: "",
        lastname: "",
        email: "",
        password: "",
        phone: "",
    });
    const [errors, setErrors] = useState<Partial<Record<keyof RegisterUserPayload, string>>>({});

    const validate = (): boolean => {
        const next: Partial<Record<keyof RegisterUserPayload, string>> = {};
        if (!formData.firstname?.trim()) next.firstname = "First name is required";
        if (!formData.lastname?.trim()) next.lastname = "Last name is required";
        if (!formData.email?.trim()) next.email = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) next.email = "Enter a valid email";
        if (!formData.password?.trim()) next.password = "Password is required";
        else if (formData.password.length < 8) next.password = "Password must be at least 8 characters";
        if (!formData.phone?.trim()) next.phone = "Phone is required";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleChange = (field: keyof RegisterUserPayload) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!token) {
            toast.error("Please log in to add a user");
            return;
        }
        if (!validate()) return;

        setIsSubmitting(true);
        try {
            const response = await registerUser(token, formData);
            if (response.status === 200 || response.status === 201) {
                toast.success("User registered successfully");
                setShowAddForm(false);
                setFormData({ firstname: "", lastname: "", email: "", password: "", phone: "" });
                setErrors({});
                onAddSuccess?.();
            } else {
                toast.error((response.data as { message?: string })?.message ?? "Failed to register user");
            }
        } catch (err: any) {
            console.error("Error registering user:", err);
            toast.error(err.response?.data?.message ?? "Failed to register user");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClass =
        "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent";
    const labelClass = "block text-sm font-medium text-gray-700 mb-2";
    const errorClass = "text-red-500 text-sm mt-1";

    return (
        <PopupContainer>
            <PopupHeader title="Add New User" onClose={setShowAddForm} />
            <div className="p-6 max-h-[85vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className={labelClass}>First name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.firstname}
                            onChange={handleChange("firstname")}
                            className={inputClass}
                            placeholder="e.g. John"
                        />
                        {errors.firstname && <p className={errorClass}>{errors.firstname}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Last name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.lastname}
                            onChange={handleChange("lastname")}
                            className={inputClass}
                            placeholder="e.g. Doe"
                        />
                        {errors.lastname && <p className={errorClass}>{errors.lastname}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Email <span className="text-red-500">*</span></label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={handleChange("email")}
                            className={inputClass}
                            placeholder="e.g. john.doe@example.com"
                        />
                        {errors.email && <p className={errorClass}>{errors.email}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Password <span className="text-red-500">*</span></label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={handleChange("password")}
                            className={inputClass}
                            placeholder="Min 8 characters"
                        />
                        {errors.password && <p className={errorClass}>{errors.password}</p>}
                    </div>
                    <div>
                        <label className={labelClass}>Phone <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.phone}
                            onChange={handleChange("phone")}
                            className={inputClass}
                            placeholder="e.g. +1234567890"
                        />
                        {errors.phone && <p className={errorClass}>{errors.phone}</p>}
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                            style={{ boxShadow: "0 4px 15px #667eea4d" }}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Registering...
                                </>
                            ) : (
                                "Register User"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </PopupContainer>
    );
}
