import { z } from 'zod';

export const storeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên cửa hàng')
    .max(200, 'Tên cửa hàng tối đa 200 ký tự'),
  address: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập địa chỉ cửa hàng')
    .max(500, 'Địa chỉ tối đa 500 ký tự'),
  provinceId: z
    .number({ message: 'Vui lòng chọn Tỉnh/Thành phố' })
    .int('Mã Tỉnh/Thành phố phải là số nguyên')
    .positive('Vui lòng chọn Tỉnh/Thành phố'),
  wardId: z
    .number({ message: 'Vui lòng chọn Phường/Xã' })
    .int('Mã Phường/Xã phải là số nguyên')
    .positive('Vui lòng chọn Phường/Xã'),
  latitude: z
    .number({ message: 'Vĩ độ không hợp lệ' })
    .min(-90, 'Vĩ độ phải nằm trong khoảng -90 đến 90')
    .max(90, 'Vĩ độ phải nằm trong khoảng -90 đến 90')
    .nullable()
    .optional(),
  longitude: z
    .number({ message: 'Kinh độ không hợp lệ' })
    .min(-180, 'Kinh độ phải nằm trong khoảng -180 đến 180')
    .max(180, 'Kinh độ phải nằm trong khoảng -180 đến 180')
    .nullable()
    .optional(),
  phone: z.string().trim().optional().or(z.literal('')),
  email: z
    .string()
    .trim()
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Email không đúng định dạng')
    .optional()
    .or(z.literal('')),
  openingHours: z.string().trim().optional().or(z.literal('')),
  isActive: z.boolean(),
  sortOrder: z
    .number({ message: 'Vui lòng nhập thứ tự hiển thị' })
    .int('Thứ tự hiển thị phải là số nguyên')
    .min(0, 'Thứ tự hiển thị phải lớn hơn hoặc bằng 0'),
});

export type StoreFormData = z.infer<typeof storeSchema>;

export const defaultStoreValues: Partial<StoreFormData> = {
  name: '',
  address: '',
  provinceId: undefined,
  wardId: undefined,
  latitude: null,
  longitude: null,
  phone: '',
  email: '',
  openingHours: '08:00-21:00 hàng ngày',
  isActive: true,
  sortOrder: 1,
};
