import { QUERY_KEY } from "@/constants/queryKey";
import { BannerActionType, BannerStatus } from "./type";

export const BANNERS_QUERY_KEY = QUERY_KEY.BANNERS;
export const BANNER_DETAIL_QUERY_KEY = QUERY_KEY.BANNER_DETAIL;

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

export const BANNER_STATUS_OPTIONS = [
  { label: 'Tất cả trạng thái', value: 'all' },
  { label: 'Đang hiển thị', value: String(BannerStatus.Active) },
  { label: 'Đã lên lịch', value: String(BannerStatus.Scheduled) },
  { label: 'Đã hết hạn', value: String(BannerStatus.Expired) },
  { label: 'Đang tắt', value: String(BannerStatus.Inactive) },
];

export const BANNER_IS_ACTIVE_OPTIONS = [
  { label: 'Kích hoạt', value: 'all' },
  { label: 'Đang bật', value: 'true' },
  { label: 'Đang tắt', value: 'false' },
];

export const BANNER_ACTION_TYPE_OPTIONS = [
  { label: 'Không thao tác', value: BannerActionType.None },
  { label: 'Mở liên kết ngoài', value: BannerActionType.ExternalLink },
  { label: 'Trang nội bộ', value: BannerActionType.InternalRoute },
  { label: 'Chi tiết sản phẩm', value: BannerActionType.Product },
  { label: 'Danh mục sản phẩm', value: BannerActionType.Category },
  { label: 'Trang khuyến mãi', value: BannerActionType.Promotion },
  { label: 'Nhận Voucher', value: BannerActionType.ApplyVoucher },
];

export const BANNER_STATUS_TAG_MAP: Record<number, { color: string; label: string }> = {
  [BannerStatus.Inactive]: { color: 'default', label: 'Đang tắt' },
  [BannerStatus.Active]: { color: 'success', label: 'Đang hiển thị' },
  [BannerStatus.Scheduled]: { color: 'processing', label: 'Đã lên lịch' },
  [BannerStatus.Expired]: { color: 'error', label: 'Đã hết hạn' },
};

export const BANNER_ACTION_TYPE_TAG_MAP: Record<number, { color: string; label: string }> = {
  [BannerActionType.None]: { color: 'default', label: 'Không có' },
  [BannerActionType.ExternalLink]: { color: 'blue', label: 'Link ngoài' },
  [BannerActionType.InternalRoute]: { color: 'cyan', label: 'Link nội bộ' },
  [BannerActionType.Product]: { color: 'orange', label: 'Sản phẩm' },
  [BannerActionType.Category]: { color: 'purple', label: 'Danh mục' },
  [BannerActionType.Promotion]: { color: 'magenta', label: 'Khuyến mãi' },
  [BannerActionType.ApplyVoucher]: { color: 'gold', label: 'Voucher' },
};
