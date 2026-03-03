import * as yup from "yup";

const firstNameSchema = yup
  .string()
  .required("First name is required")
  .trim()
  .max(255, "First name must be at most 255 characters");

const lastNameSchema = yup
  .string()
  .required("Last name is required")
  .trim()
  .max(255, "Last name must be at most 255 characters");

const emailSchema = yup
  .string()
  .required("Email is required")
  .email("Please enter a valid email address")
  .trim()
  .max(255, "Email must be at most 255 characters");

const roleSchema = yup
  .string()
  .required("Role is required");

const statusSchema = yup
  .string()
  .oneOf(["1", "2", "3"], "Invalid status")
  .required("Status is required");

export const addNewAdminSchema = yup.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  role: roleSchema,
  status: statusSchema,
});

export type AddNewAdminSchema = yup.InferType<typeof addNewAdminSchema>;