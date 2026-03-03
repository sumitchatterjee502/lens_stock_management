import * as yup from "yup";

const num = (msg: string) =>
  yup
    .number()
    .transform((v) => (v === "" || Number.isNaN(v) ? undefined : v))
    .required(msg);

const eyeFieldSchema = yup.object({
  barCodeNo: yup.string().required("Barcode is required").trim(),
  sph: num("SPH is required"), // can be minus or plus (e.g. -2.00 or +2.00)
  cyl: num("CYL is required"),
  add: num("ADD is required"),
  axis: num("Axis is required"), // can be positive or negative
});

export const addNewProductSchema = yup
  .object({
    name: yup.string().required("Name is required").trim(),
    skuCode: yup.string().required("SKU Code is required").trim(),
    skuName: yup.string().required("SKU Name is required").trim(),
    description: yup.string().optional().default("").trim(),
    details: yup.string().optional().default("").trim(),
    groupName: yup.string().required("Group name is required").trim(),
    categoryId: num("Category is required"),
    subCategoryId: num("Sub category is required"),
    coatingId: num("Coating is required"),
    qty: num("Qty is required").min(0, "Qty must be 0 or more"),
    price: num("Price is required").min(0, "Price must be 0 or more"),
    shortfall: num("Shortfall is required").min(0, "Shortfall must be 0 or more"),
    rightEye: eyeFieldSchema,
    leftEye: eyeFieldSchema,
  })
  .test(
    "eye-values-same-or-above",
    "Left eye values must be same or above right eye (and vice versa)",
    function (value) {
      if (!value?.rightEye || !value?.leftEye) return true;
      const r = value.rightEye;
      const l = value.leftEye;
      const numericFields = ["sph", "cyl", "add", "axis"] as const;
      for (const field of numericFields) {
        const rv = r[field];
        const lv = l[field];
        if (typeof rv !== "number" || typeof lv !== "number") continue;
        if (lv < rv) {
          return this.createError({
            path: `leftEye.${field}`,
            message: `Left eye ${field} must be same or above right eye (${rv})`,
          });
        }
        if (rv < lv) {
          return this.createError({
            path: `rightEye.${field}`,
            message: `Right eye ${field} must be same or above left eye (${lv})`,
          });
        }
      }
      return true;
    }
  );

export type AddNewProductSchema = yup.InferType<typeof addNewProductSchema>;
