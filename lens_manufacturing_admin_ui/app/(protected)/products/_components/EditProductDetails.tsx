"use client";

import { useState, useEffect } from "react";
import PopupContainer from "@/components/Slice/popup/PopupContainer";
import PopupHeader from "@/components/Slice/popup/PopupHeader";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { editProductSchema, EditProductSchema } from "../_schemas/EditProduct.schemas";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { Loader2, Minus, Plus } from "lucide-react";
import {
  getProductById,
  updateProduct,
  UpdateProductPayload,
} from "@/lib/api/ProductManagement";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { getListOfSubCategories } from "@/lib/api/SubCategories";
import { getListOfCoatings } from "@/lib/api/Coating";

export default function EditProductDetails({
  productId,
  setShowEditForm,
  onUpdateSuccess,
}: {
  productId: number | null;
  setShowEditForm: (show: boolean) => void;
  onUpdateSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [subCategories, setSubCategories] = useState<
    { id: number; name: string; categoryId: number }[]
  >([]);
  const [coatings, setCoatings] = useState<{ id: number; name: string }[]>([]);
  const [filteredSubCategories, setFilteredSubCategories] = useState<
    { id: number; name: string }[]
  >([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EditProductSchema>({
    resolver: yupResolver(editProductSchema),
    defaultValues: {
      name: "",
      skuCode: "",
      skuName: "",
      description: "",
      details: "",
      groupName: "",
      categoryId: undefined,
      subCategoryId: undefined,
      coatingId: undefined,
      barCodeNo: "",
      qty: 0,
      price: 0,
      sph: 0,
      cyl: 0,
      add: 0,
      axis: 0,
      shortfall: 0,
      status: true,
    },
  });

  const categoryId = watch("categoryId");

  useEffect(() => {
    if (!categoryId) {
      setFilteredSubCategories([]);
      setValue("subCategoryId", undefined as any);
      return;
    }
    const filtered = subCategories
      .filter((sc) => sc.categoryId === categoryId)
      .map(({ id, name }) => ({ id, name }));
    setFilteredSubCategories(filtered);
    setValue("subCategoryId", undefined as any);
  }, [categoryId, subCategories, setValue]);

  useEffect(() => {
    if (!token) return;
    const fetchOptions = async () => {
      try {
        const [catRes, subCatRes, coatRes] = await Promise.all([
          getListOfCategories(token),
          getListOfSubCategories(token),
          getListOfCoatings(token),
        ]);
        if (catRes.status === 200 && catRes.data?.responseData)
          setCategories(catRes.data.responseData);
        if (subCatRes.status === 200 && subCatRes.data?.responseData) {
          const list = Array.isArray(subCatRes.data.responseData)
            ? subCatRes.data.responseData
            : subCatRes.data.responseData?.data ?? [];
          setSubCategories(
            list.map((s: any) => ({
              id: s.id,
              name: s.name,
              categoryId: s.categoryId ?? s.category?.id ?? 0,
            }))
          );
        }
        if (coatRes.status === 200 && coatRes.data?.responseData)
          setCoatings(coatRes.data.responseData);
      } catch (e) {
        console.error("Error fetching options:", e);
      }
    };
    fetchOptions();
  }, [token]);

  useEffect(() => {
    if (!token || productId == null) return;
    setLoading(true);
    setFetchError(null);
    getProductById(token, productId)
      .then((res) => {
        if (res.status !== 200 || !res.data?.responseData) {
          setFetchError("Failed to load product");
          return;
        }
        const d = res.data.responseData as any;
        const price = typeof d.price === "string" ? parseFloat(d.price) : Number(d.price);
        reset({
          name: d.name ?? "",
          skuCode: d.skuCode ?? "",
          skuName: d.skuName ?? "",
          description: d.description ?? "",
          details: d.details ?? "",
          groupName: d.groupName ?? "",
          categoryId: d.categoryId ?? undefined,
          subCategoryId: d.subCategoryId ?? undefined,
          coatingId: d.coatingId ?? undefined,
          barCodeNo: d.barCodeNo ?? "",
          qty: Number(d.qty) ?? 0,
          price: Number.isNaN(price) ? 0 : price,
          sph: Number(d.sph) ?? 0,
          cyl: Number(d.cyl) ?? 0,
          add: Number(d.add) ?? 0,
          axis: Number(d.axis) ?? 0,
          shortfall: Number(d.shortfall) ?? 0,
          status: d.status === true,
        });
      })
      .catch((err) => {
        console.error("Error fetching product:", err);
        setFetchError(err.response?.data?.message ?? "Failed to load product");
        toast.error("Failed to load product details");
      })
      .finally(() => setLoading(false));
  }, [token, productId, reset]);

  const onSubmit = async (data: EditProductSchema) => {
    if (!token || productId == null) return;
    setIsSubmitting(true);
    try {
      const payload: UpdateProductPayload = {
        name: data.name,
        skuCode: data.skuCode,
        skuName: data.skuName,
        description: data.description || null,
        details: data.details || null,
        groupName: data.groupName,
        coatingId: data.coatingId,
        categoryId: data.categoryId,
        subCategoryId: data.subCategoryId,
        barCodeNo: data.barCodeNo,
        qty: Number(data.qty),
        price: Number(data.price),
        sph: Number(data.sph),
        cyl: Number(data.cyl),
        add: Number(data.add),
        axis: Number(data.axis),
        shortfall: Number(data.shortfall),
        status: data.status,
      };
      const response = await updateProduct(token, productId, payload);
      if (response.status === 200) {
        toast.success("Product updated successfully");
        setShowEditForm(false);
        onUpdateSuccess?.();
      } else {
        toast.error((response.data?.message as string) ?? "Failed to update product");
      }
    } catch (error: any) {
      console.error("Error updating product:", error);
      toast.error(error.response?.data?.message ?? "Failed to update product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent";
  const labelClass = "block text-sm font-medium text-gray-700 mb-2";
  const errorClass = "text-red-500 text-sm mt-1";

  const qtyValue = watch("qty") ?? 0;
  const setQty = (n: number) => setValue("qty", Math.max(0, n));

  if (productId == null) return null;

  return (
    <PopupContainer>
      <PopupHeader title="Edit Product Details" onClose={setShowEditForm} />
      <div className="p-6 max-h-[85vh] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#667eea]" />
          </div>
        ) : fetchError ? (
          <div className="py-6 text-center text-gray-600">
            <p>{fetchError}</p>
            <button
              type="button"
              onClick={() => setShowEditForm(false)}
              className="mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((data: EditProductSchema) => onSubmit(data))}
            className="space-y-6"
          >
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-gray-800">Product details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Name</label>
                  <input
                    type="text"
                    {...register("name")}
                    className={inputClass}
                    placeholder="e.g. Blue Cut Lens -2.00 2"
                  />
                  {errors.name && <p className={errorClass}>{errors.name.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>SKU Code</label>
                  <input
                    type="text"
                    {...register("skuCode")}
                    className={inputClass}
                    placeholder="e.g. BCL-200-SV-G-2"
                  />
                  {errors.skuCode && <p className={errorClass}>{errors.skuCode.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>SKU Name</label>
                  <input
                    type="text"
                    {...register("skuName")}
                    className={inputClass}
                    placeholder="e.g. Blue Cut Lens Single Vision Green 2"
                  />
                  {errors.skuName && <p className={errorClass}>{errors.skuName.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>Group Name</label>
                  <input
                    type="text"
                    {...register("groupName")}
                    className={inputClass}
                    placeholder="e.g. Blue Cut"
                  />
                  {errors.groupName && <p className={errorClass}>{errors.groupName.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <select {...register("categoryId", { valueAsNumber: true })} className={inputClass}>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className={errorClass}>{errors.categoryId.message}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Sub Category</label>
                  <select
                    {...register("subCategoryId", { valueAsNumber: true })}
                    className={inputClass}
                    disabled={!categoryId}
                  >
                    <option value="">Select sub category</option>
                    {filteredSubCategories.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </select>
                  {errors.subCategoryId && (
                    <p className={errorClass}>{errors.subCategoryId.message}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Coating</label>
                  <select {...register("coatingId", { valueAsNumber: true })} className={inputClass}>
                    <option value="">Select coating</option>
                    {coatings.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {errors.coatingId && (
                    <p className={errorClass}>{errors.coatingId.message}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Barcode No</label>
                  <input
                    type="text"
                    {...register("barCodeNo")}
                    className={inputClass}
                    placeholder="e.g. 8901234567892"
                  />
                  {errors.barCodeNo && (
                    <p className={errorClass}>{errors.barCodeNo.message}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Price</label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    {...register("price", { valueAsNumber: true })}
                    className={inputClass}
                  />
                  {errors.price && <p className={errorClass}>{errors.price.message}</p>}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-6">
              <h3 className="text-base font-semibold text-gray-800 mb-4">Lens values</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>SPH</label>
                  <input
                    type="number"
                    step={0.25}
                    {...register("sph", { valueAsNumber: true })}
                    className={inputClass}
                    placeholder="e.g. -2.00 or +0.50"
                  />
                  {errors.sph && <p className={errorClass}>{errors.sph.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>CYL</label>
                  <input
                    type="number"
                    step={0.25}
                    {...register("cyl", { valueAsNumber: true })}
                    className={inputClass}
                    placeholder="e.g. -0.50 or +0.25"
                  />
                  {errors.cyl && <p className={errorClass}>{errors.cyl.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>ADD</label>
                  <input
                    type="number"
                    step={0.25}
                    {...register("add", { valueAsNumber: true })}
                    className={inputClass}
                    placeholder="e.g. 0 or +2.00"
                  />
                  {errors.add && <p className={errorClass}>{errors.add.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>AXIS</label>
                  <input
                    type="number"
                    step={1}
                    {...register("axis", { valueAsNumber: true })}
                    className={inputClass}
                    placeholder="e.g. 0 to 180"
                  />
                  {errors.axis && <p className={errorClass}>{errors.axis.message}</p>}
                </div>
              </div>
              <div className="space-y-4 mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Qty</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQty(qtyValue - 1)}
                      className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      {...register("qty", { valueAsNumber: true })}
                      className="w-16 text-center px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQty(qtyValue + 1)}
                      className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {errors.qty && <p className={errorClass}>{errors.qty.message}</p>}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Shortfall</label>
                  <input
                    type="number"
                    min={0}
                    {...register("shortfall", { valueAsNumber: true })}
                    className="w-24 px-3 py-2 text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                {errors.shortfall && (
                  <p className={errorClass}>{errors.shortfall.message}</p>
                )}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register("status")} className="rounded" />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowEditForm(false)}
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
                    Updating...
                  </>
                ) : (
                  "Update Product"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </PopupContainer>
  );
}
