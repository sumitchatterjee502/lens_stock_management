import * as yup from "yup";

const num = (msg: string) =>
  yup
    .number()
    .transform((v) => (v === "" || Number.isNaN(v) ? undefined : v))
    .required(msg);

export const editProductSchema = yup.object({
  name: yup.string().required("Name is required").trim(),
  skuCode: yup.string().required("SKU Code is required").trim(),
  skuName: yup.string().required("SKU Name is required").trim(),
  description: yup.string().optional().nullable().default("").trim(),
  details: yup.string().optional().nullable().default("").trim(),
  groupName: yup.string().required("Group name is required").trim(),
  categoryId: num("Category is required"),
  subCategoryId: num("Sub category is required"),
  coatingId: num("Coating is required"),
  barCodeNo: yup.string().required("Barcode is required").trim(),
  qty: num("Qty is required").min(0, "Qty must be 0 or more"),
  price: num("Price is required").min(0, "Price must be 0 or more"),
  sph: num("SPH is required"),
  cyl: num("CYL is required"),
  add: num("ADD is required"),
  axis: num("Axis is required"),
  shortfall: num("Shortfall is required").min(0, "Shortfall must be 0 or more"),
  status: yup.boolean().required("Status is required"),
});

export type EditProductSchema = yup.InferType<typeof editProductSchema>;
