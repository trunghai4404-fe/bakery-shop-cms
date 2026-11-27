import { ERROR_CODES } from "@/constants/errors";

export const DATE_TIME_FORMATS = {
  FULL: 'HH:mm:ss DD/MM/YYYY',
  DATETIME: 'HH:mm DD/MM/YYYY',
  DATE: 'DD/MM/YYYY',
  TIME: 'HH:mm',
} as const;

export type DateTimeFormatPattern =
  | (typeof DATE_TIME_FORMATS)[keyof typeof DATE_TIME_FORMATS]
  | string;

/**
 * Format a date/time input (ISO string, Date object, or timestamp number)
 * into a formatted date/time string.
 *
 * Supported format patterns:
 * - DATE_TIME_FORMATS.FULL -> 'HH:mm:ss DD/MM/YYYY'
 * - DATE_TIME_FORMATS.DATETIME -> 'HH:mm DD/MM/YYYY'
 * - DATE_TIME_FORMATS.DATE -> 'DD/MM/YYYY'
 * - DATE_TIME_FORMATS.TIME -> 'HH:mm'
 *
 * @param dateInput - Date string, Date object, or timestamp number
 * @param formatPattern - Format pattern (default: DATE_TIME_FORMATS.DATETIME)
 * @param fallback - Fallback value if date is invalid or empty (default: '—')
 */
export const formatTime = (
  dateInput?: string | Date | number | null,
  formatPattern: DateTimeFormatPattern = DATE_TIME_FORMATS.DATETIME,
  fallback: string = '—',
): string => {
  if (!dateInput) return fallback;

  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (isNaN(date.getTime())) {
    return fallback;
  }

  const pad = (num: number): string => num.toString().padStart(2, '0');

  const year = date.getFullYear().toString();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return formatPattern
    .replace(/YYYY/gi, year)
    .replace(/MM/g, month)
    .replace(/DD/gi, day)
    .replace(/HH/gi, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/gi, seconds);
};

export const slugify = (text: string): string => {
  if (!text) return '';
  let str = text.toLowerCase();
  str = str.replace(/á|à|ả|ã|ạ|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ/g, 'a');
  str = str.replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/g, 'e');
  str = str.replace(/i|í|ì|ỉ|ĩ|ị/g, 'i');
  str = str.replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/g, 'o');
  str = str.replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/g, 'u');
  str = str.replace(/ý|ỳ|ỷ|ỹ|ỵ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/[^a-z0-9 -]/g, '');
  str = str.replace(/\s+/g, '-');
  str = str.replace(/-+/g, '-');
  str = str.replace(/^-+|-+$/g, '');
  return str;
};

export const formatCurrency = (amount?: number | null, fallback: string = '0 ₫'): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return fallback;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

interface ApiErrorLike {
  code?: string;
  errorCode?: string;
  errors?: Array<{ code?: string; fieldName?: string; description?: string }>;
  response?: {
    data?: {
      code?: string;
      errorCode?: string;
      errors?: Array<{ code?: string; fieldName?: string; description?: string }>;
    };
  };
}

export const getErrorMessage = (error: unknown, fallBackMsg: string = 'Có lỗi xảy ra') => {
  const err = error as ApiErrorLike | undefined;
  const errorCode =
    err?.errors?.[0]?.code ||
    err?.response?.data?.errors?.[0]?.code ||
    err?.errorCode ||
    err?.response?.data?.errorCode ||
    err?.code ||
    err?.response?.data?.code;

  if (!errorCode) {
    return fallBackMsg;
  }

  switch (errorCode) {
    case ERROR_CODES.VALIDATION_ERROR:
      return 'Dữ liệu không hợp lệ';
    case ERROR_CODES.PRODUCT_NOT_FOUND:
      return 'Không tìm thấy sản phẩm';
    case ERROR_CODES.PRODUCT_SLUG_ALREADY_EXISTS:
      return 'Slug sản phẩm đã tồn tại';
    case ERROR_CODES.PRODUCT_SKU_ALREADY_EXISTS:
      return 'SKU sản phẩm đã tồn tại';
    case ERROR_CODES.CATEGORY_NOT_FOUND:
      return 'Không tìm thấy danh mục';
    case ERROR_CODES.CATEGORY_SLUG_ALREADY_EXISTS:
      return 'Slug danh mục đã tồn tại';
    case ERROR_CODES.BANNER_NOT_FOUND:
      return 'Không tìm thấy banner';
    case ERROR_CODES.ROLE_NOT_FOUND:
      return 'Không tìm thấy vai trò';
    case ERROR_CODES.ROLE_ALREADY_EXISTS:
      return 'Mã vai trò đã tồn tại';
    case ERROR_CODES.USER_NOT_FOUND:
      return 'Không tìm thấy người dùng';
    case ERROR_CODES.ORDER_NOT_FOUND:
      return 'Không tìm thấy đơn hàng';
    case ERROR_CODES.INVALID_ORDER_STATUS:
      return 'Trạng thái đơn hàng không hợp lệ';
    case ERROR_CODES.INVALID_ORDER_STATUS_TRANSITION:
      return 'Không thể chuyển sang trạng thái đơn hàng này';
    case ERROR_CODES.INVALID_PAYMENT_STATUS:
      return 'Trạng thái thanh toán không hợp lệ';
    case ERROR_CODES.CANCEL_REASON_REQUIRED:
      return 'Vui lòng nhập lý do hủy đơn hàng';
    case ERROR_CODES.PAYMENT_METHOD_NOT_FOUND:
      return 'Không tìm thấy phương thức thanh toán';
    case ERROR_CODES.SHIPPING_METHOD_NOT_FOUND:
      return 'Không tìm thấy phương thức vận chuyển';
    case ERROR_CODES.INVALID_STORE:
      return 'Thông tin cửa hàng không hợp lệ';
    case ERROR_CODES.INVALID_STORE_LOCATION:
      return 'Tọa độ cửa hàng không hợp lệ';
    case ERROR_CODES.INVALID_PROVINCE:
      return 'Tỉnh/Thành phố không hợp lệ hoặc không hoạt động';
    case ERROR_CODES.INVALID_WARD:
      return 'Phường/Xã không hợp lệ hoặc không thuộc Tỉnh/Thành phố đã chọn';
    case ERROR_CODES.STORE_ID_REQUIRED:
      return 'Vui lòng chọn cửa hàng trước khi tạo đơn hàng';
    case ERROR_CODES.STORE_NOT_FOUND:
      return 'Không tìm thấy cửa hàng hoặc cửa hàng đã ngừng hoạt động';
    case ERROR_CODES.CONFLICT:
      return 'Không thể xóa vai trò mặc định của hệ thống';
    case ERROR_CODES.UNAUTHORIZED:
      return 'Không có quyền truy cập';
    case ERROR_CODES.FORBIDDEN:
      return 'Không có quyền thực hiện thao tác';
    default:
      return fallBackMsg;
  }
};