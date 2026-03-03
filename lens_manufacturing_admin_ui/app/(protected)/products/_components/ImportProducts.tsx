"use client";

import { useState, useEffect } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { Loader2, Upload } from "lucide-react";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { importProducts } from "@/lib/api/ProductManagement";

const EXCEL_ACCEPT = ".xlsx,.xls";
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
const inputClass =
  "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent";
const labelClass = "block text-sm font-medium text-gray-700 mb-2";
const errorClass = "text-red-500 text-sm mt-1";

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

export default function ImportProducts({
  setShowImportForm,
  onImportSuccess,
}: {
  setShowImportForm: (show: boolean) => void;
  onImportSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!token) return;
    const fetchCategories = async () => {
      try {
        const res = await getListOfCategories(token);
        if (res.status === 200 && res.data?.responseData) {
          setCategories(res.data.responseData);
        }
      } catch (e) {
        console.error("Error fetching categories:", e);
        toast.error("Failed to load categories");
      }
    };
    fetchCategories();
  }, [token]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    setFileError("");
    setUploadProgress(0);
    if (!chosen) {
      setFile(null);
      return;
    }
    
    // Validate file extension
    const ext = chosen.name.split(".").pop()?.toLowerCase();
    if (ext !== "xlsx" && ext !== "xls") {
      setFileError("Please upload an Excel file (.xlsx or .xls)");
      setFile(null);
      e.target.value = "";
      return;
    }
    
    // Validate file size
    if (chosen.size > MAX_FILE_SIZE) {
      setFileError(`File size exceeds maximum limit of ${formatFileSize(MAX_FILE_SIZE)}. Your file is ${formatFileSize(chosen.size)}.`);
      setFile(null);
      e.target.value = "";
      return;
    }
    
    setFile(chosen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFileError("");

    if (categoryId === "" || !categoryId) {
      toast.error("Please select a category");
      return;
    }
    if (!file) {
      setFileError("Please select an Excel file to upload");
      return;
    }

    if (!token) {
      toast.error("Please login to import products");
      return;
    }

    setIsSubmitting(true);
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await importProducts(
        token, 
        Number(categoryId), 
        formData,
        (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      );
      
      if (response.status === 200 || response.status === 201) {
        toast.success(response.data?.message || "Products imported successfully");
        setCategoryId("");
        setFile(null);
        setFileError("");
        setUploadProgress(0);
        setShowImportForm(false);
        onImportSuccess?.();
      } else {
        toast.error(response.data?.message || "Import failed");
      }
    } catch (err: any) {
      console.error("Import error:", err);
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        toast.error("Upload timeout. The file may be too large. Please try again or contact support.");
      } else {
        toast.error(err.response?.data?.message || "Failed to import products");
      }
      setUploadProgress(0);
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  return (
    <PopupContainer>
      <PopupHeader title="Import Products" onClose={setShowImportForm} />
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={labelClass}>Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value === "" ? "" : Number(e.target.value))}
              className={inputClass}
              required
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Upload Excel file</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 font-medium">
                <Upload className="w-4 h-4 text-gray-600" />
                <span>Choose file</span>
                <input
                  type="file"
                  accept={EXCEL_ACCEPT}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {file && (
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-gray-600 truncate max-w-[200px]" title={file.name}>
                    {file.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatFileSize(file.size)}
                  </span>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Accepted: .xlsx, .xls (Max size: {formatFileSize(MAX_FILE_SIZE)})
            </p>
            {fileError && <p className={errorClass}>{fileError}</p>}
            
            {/* Upload Progress Bar */}
            {isUploading && uploadProgress > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-600">Uploading...</span>
                  <span className="text-xs text-gray-600">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-[#667eea] to-[#764ba2] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowImportForm(false)}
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
                  Importing...
                </>
              ) : (
                "Import"
              )}
            </button>
          </div>
        </form>
      </div>
    </PopupContainer>
  );
}
