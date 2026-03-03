"use client";

import { AlertTriangle } from "lucide-react";

export type ConfirmAlertVariant = "danger" | "warning" | "info" | "primary";

interface ConfirmAlertProps {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  variant?: ConfirmAlertVariant;
  loading?: boolean;
}

const variantStyles: Record<
  ConfirmAlertVariant,
  { button: string; icon: string; iconBg: string }
> = {
  danger: { button: "bg-red-600 hover:bg-red-700 focus:ring-red-500", icon: "text-red-600", iconBg: "bg-red-100" },
  warning: { button: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500", icon: "text-amber-600", iconBg: "bg-amber-100" },
  info: { button: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500", icon: "text-blue-600", iconBg: "bg-blue-100" },
  primary: { button: "bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:opacity-90 focus:ring-[#667eea]", icon: "text-[#667eea]", iconBg: "bg-[#667eea]" },
};

export default function ConfirmAlert({
  open,
  onClose,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  variant = "danger",
  loading = false,
}: ConfirmAlertProps) {
  if (!open) return null;

  const styles = variantStyles[variant];

  const handleConfirm = async () => {
    await onConfirm();
    // Parent may call onClose() after success; we don't auto-close so they can keep dialog open on error
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div
        className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6"
        style={{ boxShadow: "0 4px 15px rgba(0,0,0,0.15)" }}
        role="alertdialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <div className="flex gap-4">
          <div
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${variant === "danger" ? "bg-red-100" : variant === "warning" ? "bg-amber-100" : "bg-blue-100"}`}
          >
            <AlertTriangle
              className={`w-6 h-6 ${variant === "danger" ? "text-red-600" : variant === "warning" ? "text-amber-600" : "text-blue-600"}`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="confirm-title"
              className="text-lg font-semibold text-gray-900"
            >
              {title}
            </h3>
            <p id="confirm-message" className="mt-1 text-sm text-gray-600">
              {message}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`px-4 py-2.5 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${styles.button}`}
          >
            {loading ? "..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
