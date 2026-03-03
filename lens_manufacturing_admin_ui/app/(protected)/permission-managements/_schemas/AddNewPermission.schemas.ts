import * as yup from "yup";

const nameSchema = yup.string().required('Name is required').trim().max(255, 'Name must be at most 255 characters');
const descriptionSchema = yup.string().required('Description is required').trim().max(255, 'Description must be at most 255 characters');

//const statusSchema = yup.number().required('Status is required').oneOf([1, 2, 3], 'Invalid status');

const typeSchema = yup.string().required('Type is required').trim().max(255, 'Type must be at most 255 characters');
export const addNewPermissionSchema = yup.object({
    name: nameSchema,
    description: descriptionSchema,
    //status: statusSchema,
    type: typeSchema,
});

export type AddNewPermissionSchema = yup.InferType<typeof addNewPermissionSchema>;