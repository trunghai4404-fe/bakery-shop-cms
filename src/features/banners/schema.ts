import { z } from 'zod';
import { BannerActionType } from './type';

export const bannerSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Tiêu đề banner không được để trống.')
      .max(250, 'Tiêu đề không được vượt quá 250 ký tự.'),
    imageUrl: z
      .string()
      .trim()
      .min(1, 'Hình ảnh banner (Desktop) không được để trống.')
      .max(1000, 'Đường dẫn ảnh không được vượt quá 1000 ký tự.'),
    mobileImageUrl: z
      .string()
      .trim()
      .max(1000, 'Đường dẫn ảnh mobile không được vượt quá 1000 ký tự.')
      .optional()
      .or(z.literal('')),
    actionType: z.number().min(0).max(6),
    targetValue: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),
    sortOrder: z.number().min(0, 'Thứ tự hiển thị phải lớn hơn hoặc bằng 0'),
    openInNewTab: z.boolean(),
    isActive: z.boolean(),
    startDate: z.string().nullable().optional(),
    endDate: z.string().nullable().optional(),
    metadata: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.actionType !== BannerActionType.None) {
        return Boolean(data.targetValue && data.targetValue.trim().length > 0);
      }
      return true;
    },
    {
      message: 'Giá trị hành động (đường dẫn / mã / liên kết) là bắt buộc khi chọn loại hành động.',
      path: ['targetValue'],
    }
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate).getTime() >= new Date(data.startDate).getTime();
      }
      return true;
    },
    {
      message: 'Thời gian kết thúc phải lớn hơn hoặc bằng thời gian bắt đầu.',
      path: ['endDate'],
    }
  );

export type BannerFormData = z.infer<typeof bannerSchema>;

export const defaultBannerValues: BannerFormData = {
  title: '',
  imageUrl: '',
  mobileImageUrl: '',
  actionType: BannerActionType.None,
  targetValue: '',
  sortOrder: 0,
  openInNewTab: false,
  isActive: true,
  startDate: null,
  endDate: null,
  metadata: '',
};
