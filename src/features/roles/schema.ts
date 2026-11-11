import { z } from 'zod';

export const roleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Mã vai trò không được để trống.')
    .max(100, 'Mã vai trò không được vượt quá 100 ký tự.')
    .regex(/^[A-Za-z0-9_]+$/, 'Mã vai trò chỉ gồm chữ cái, chữ số và dấu gạch dưới.'),
  name: z
    .string()
    .trim()
    .min(1, 'Tên vai trò không được để trống.')
    .max(100, 'Tên vai trò không được vượt quá 100 ký tự.'),
  description: z
    .string()
    .trim()
    .max(100, 'Mô tả không được vượt quá 100 ký tự.')
    .optional()
    .or(z.literal('')),
  permissionIds: z.array(z.number()),
});

export type RoleFormData = z.infer<typeof roleSchema>;

export const defaultRoleValues: RoleFormData = {
  code: '',
  name: '',
  description: '',
  permissionIds: [],
};
