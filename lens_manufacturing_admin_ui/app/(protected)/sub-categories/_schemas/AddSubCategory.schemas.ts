import * as yup from 'yup';

// Get files from value (React Hook Form passes FileList from input type="file")
function getFiles(value: any): File[] {
    if (!value) return [];
    if (value instanceof FileList) {
        return Array.from(value);
    }
    if (Array.isArray(value)) {
        return value.filter((item): item is File => item instanceof File);
    }
    if (value instanceof File) {
        return [value];
    }
    return [];
}

const nameSchema = yup.string().required('Name is required').trim().max(255, 'Name must be at most 255 characters');
const statusSchema = yup.number().required('Status is required').oneOf([1, 2, 3], 'Invalid status');
const categoryIdSchema = yup.number().required('Category is required');
const codeSchema = yup.string().required('Code is required').trim().max(255, 'Code must be at most 255 characters');
const coatingIdSchema = yup.number().required('Coating is required');
// const imagesSchema = yup
//     .mixed()
//     .required('Images are required')
//     .test('fileSize', 'Each file must be less than 5MB', (value: any) => {
//         const files = getFiles(value);
//         if (files.length === 0) return true;
//         return files.every((file) => file.size <= 5 * 1024 * 1024); // 5MB per file
//     })
//     .test('fileExtension', 'All files must be valid image extensions', (value: any) => {
//         const files = getFiles(value);
//         if (files.length === 0) return true;
//         const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
//         return files.every((file) => {
//             const name = file.name;
//             if (!name || typeof name !== 'string') return false;
//             return validExtensions.some((ext) => name.toLowerCase().endsWith(ext));
//         });
//     });

export const addSubCategorySchema = yup.object({
    name: nameSchema,
    status: statusSchema,
    category_id: categoryIdSchema,
    code: codeSchema,
    coating_id: coatingIdSchema,
   // images: imagesSchema,
});

export type AddSubCategorySchema = yup.InferType<typeof addSubCategorySchema>;