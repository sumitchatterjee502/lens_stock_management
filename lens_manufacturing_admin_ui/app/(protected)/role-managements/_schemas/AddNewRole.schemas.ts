import * as yup from "yup";
const nameSchema = yup.string().required('Name is required').trim().max(255, 'Name must be at most 255 characters');
const descriptionSchema = yup.string().required('Description is required').trim().max(255, 'Description must be at most 255 characters');
const isActive = yup.number().required('Status is required').oneOf([1, 0], 'Invalid status');

export const addNewRoleSchema = yup.object({
    name: nameSchema,
    description: descriptionSchema,
    isActive: isActive,
});

export type AddNewRoleSchema = yup.InferType<typeof addNewRoleSchema>;