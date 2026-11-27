import { z } from 'zod';

export const cancelOrderSchema = z.object({
  cancelReason: z
    .string()
    .trim()
    .min(3, 'Vui lòng nhập lý do hủy đơn (tối thiểu 3 ký tự)')
    .max(500, 'Lý do hủy đơn không vượt quá 500 ký tự'),
});

export type CancelOrderFormData = z.infer<typeof cancelOrderSchema>;

