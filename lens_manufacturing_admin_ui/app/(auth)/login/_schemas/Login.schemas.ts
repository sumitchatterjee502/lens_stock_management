import * as yup from "yup";

const emailSchema = yup
  .string()
  .required("Email is required")
  .email("Please enter a valid email address")
  .trim()
  .max(255, "Email must be at most 255 characters");

const passwordSchema = yup
  .string()
  .required("Password is required")
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

export const loginSchema = yup.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginFormValues = yup.InferType<typeof loginSchema>;
