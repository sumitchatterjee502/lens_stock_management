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

const statusSchema = yup
    .number()
    .required("Status is required")
    .oneOf([1, 2, 3], "Invalid status")
    .required("Status is required");

export const addNewCoatingSchema = yup.object({
    name: nameSchema,
    code: codeSchema,
    status: statusSchema,
});

export type AddNewCoatingSchema = yup.InferType<typeof addNewCoatingSchema>;