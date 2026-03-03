import * as yup from "yup";

const nameSchema = yup
    .string()
    .required("Name is required")
    .trim()
    .max(255, "Name must be at most 255 characters");

const codeSchema = yup
    .string()
    .required("Code is required")
    .trim()
    .max(255, "Code must be at most 255 characters");

// Get the File from value (React Hook Form passes FileList from input type="file")
function getFile(value: any): File | null {
    if (!value) return null;
    const file = value instanceof File ? value : value?.[0] ?? value?.file;
    return file instanceof File ? file : null;
}

const imageSchema = yup
    .mixed()
    .required("Image is required")
    .test("fileSize", "File size must be less than 5MB", (value: any) => {
        const file = getFile(value);
        if (!file) return true;
        if (file.size == null) return true;
        return file.size <= 5 * 1024 * 1024; // 5MB
    })
    .test("fileExtension", "File must be a valid image extension", (value: any) => {
        const file = getFile(value);
        if (!file) return true;
        const name = file.name;
        if (!name || typeof name !== "string") return false;
        const validExtensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"];
        return validExtensions.some((ext) => name.toLowerCase().endsWith(ext));
    })

const statusSchema = yup
    .number()
    .required("Status is required")
    .oneOf([1, 2, 3], "Invalid status")
    .required("Status is required");

export const addNewCategorySchema = yup.object({
    name: nameSchema,
    code: codeSchema,
    image: imageSchema,
    status: statusSchema,
});

export type AddNewCategorySchema = yup.InferType<typeof addNewCategorySchema>;