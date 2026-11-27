import type {
  FulfillmentType,
  OrderStatus,
  OrderSummaryDto,
  PaymentStatus,
} from './type';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

export interface StatusDisplayMeta {
  label: string;
  color: string;
  hex: string;
  badgeClassName: string;
}

export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusDisplayMeta> = {
  Pending: {
    label: 'Chờ xác nhận',
    color: 'magenta',
    hex: '#E2B2C0',
    badgeClassName: 'bg-primary-container text-on-primary-container border-primary/50',
  },
  Confirmed: {
    label: 'Đã xác nhận',
    color: 'gold',
    hex: '#B79A6A',
    badgeClassName: 'bg-warning-container text-on-warning-container border-warning/40',
  },
  Preparing: {
    label: 'Đang chuẩn bị',
    color: 'orange',
    hex: '#B9955B',
    badgeClassName: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ReadyForPickup: {
    label: 'Sẵn sàng lấy',
    color: 'cyan',
    hex: '#9BAF98',
    badgeClassName: 'bg-tertiary-container text-on-tertiary-container border-tertiary/40',
  },
  Shipping: {
    label: 'Đang giao',
    color: 'blue',
    hex: '#9A7668',
    badgeClassName: 'bg-secondary-container text-on-secondary-container border-secondary/40',
  },
  Completed: {
    label: 'Hoàn thành',
    color: 'green',
    hex: '#7E9A79',
    badgeClassName: 'bg-success-container text-on-success-container border-success/40',
  },
  Cancelled: {
    label: 'Đã hủy',
    color: 'red',
    hex: '#B85C62',
    badgeClassName: 'bg-error-container text-on-error-container border-error/40',
  },
};

export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, StatusDisplayMeta> = {
  Unpaid: {
    label: 'Chưa thanh toán',
    color: 'default',
    hex: '#806D67',
    badgeClassName: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  Paid: {
    label: 'Đã thanh toán',
    color: 'green',
    hex: '#7E9A79',
    badgeClassName: 'bg-success-container text-on-success-container border-success/40',
  },
  Failed: {
    label: 'Thanh toán lỗi',
    color: 'red',
    hex: '#B85C62',
    badgeClassName: 'bg-error-container text-on-error-container border-error/40',
  },
  Refunded: {
    label: 'Đã hoàn tiền',
    color: 'purple',
    hex: '#9A7668',
    badgeClassName: 'bg-secondary-container text-on-secondary-container border-secondary/40',
  },
};

export const FULFILLMENT_TYPE_CONFIG: Record<FulfillmentType, { label: string; color: string }> = {
  Delivery: {
    label: 'Giao hàng',
    color: 'blue',
  },
  Pickup: {
    label: 'Nhận tại cửa hàng',
    color: 'gold',
  },
};

export const FULFILLMENT_TYPE_OPTIONS = [
  { label: 'Tất cả hình thức', value: 'all' },
  { label: 'Giao hàng', value: 'Delivery' },
  { label: 'Nhận tại cửa hàng', value: 'Pickup' },
];

export const PAYMENT_STATUS_OPTIONS: Array<{ label: string; value: PaymentStatus }> = [
  { label: 'Chưa thanh toán', value: 'Unpaid' },
  { label: 'Đã thanh toán', value: 'Paid' },
  { label: 'Thanh toán lỗi', value: 'Failed' },
  { label: 'Đã hoàn tiền', value: 'Refunded' },
];

export const PAYMENT_STATUS_FILTER_OPTIONS = [
  { label: 'Tất cả thanh toán', value: 'all' },
  ...PAYMENT_STATUS_OPTIONS,
];

export interface OrderTabDefinition {
  key: OrderStatus | 'all';
  label: string;
  summaryKey: keyof OrderSummaryDto;
}

export const ORDER_STATUS_TABS: OrderTabDefinition[] = [
  { key: 'all', label: 'Tất cả', summaryKey: 'all' },
  { key: 'Pending', label: 'Chờ xác nhận', summaryKey: 'pending' },
  { key: 'Confirmed', label: 'Đã xác nhận', summaryKey: 'confirmed' },
  { key: 'Preparing', label: 'Đang chuẩn bị', summaryKey: 'preparing' },
  { key: 'ReadyForPickup', label: 'Sẵn sàng lấy', summaryKey: 'readyForPickup' },
  { key: 'Shipping', label: 'Đang giao', summaryKey: 'shipping' },
  { key: 'Completed', label: 'Hoàn thành', summaryKey: 'completed' },
  { key: 'Cancelled', label: 'Đã hủy', summaryKey: 'cancelled' },
];

export const WORKFLOW_BY_FULFILLMENT: Record<FulfillmentType, OrderStatus[]> = {
  Delivery: ['Pending', 'Confirmed', 'Preparing', 'Shipping', 'Completed'],
  Pickup: ['Pending', 'Confirmed', 'Preparing', 'ReadyForPickup', 'Completed'],
};

export interface NextStatusAction {
  targetStatus: OrderStatus;
  buttonLabel: string;
}

export const getNextOrderAction = (
  currentStatus: OrderStatus,
  fulfillmentType: FulfillmentType,
): NextStatusAction | null => {
  switch (currentStatus) {
    case 'Pending':
      return { targetStatus: 'Confirmed', buttonLabel: 'Xác nhận đơn hàng' };
    case 'Confirmed':
      return { targetStatus: 'Preparing', buttonLabel: 'Chuẩn bị đơn hàng' };
    case 'Preparing':
      return fulfillmentType === 'Pickup'
        ? { targetStatus: 'ReadyForPickup', buttonLabel: 'Sẵn sàng lấy hàng' }
        : { targetStatus: 'Shipping', buttonLabel: 'Sẵn sàng giao hàng' };
    case 'ReadyForPickup':
      return { targetStatus: 'Completed', buttonLabel: 'Hoàn thành' };
    case 'Shipping':
      return { targetStatus: 'Completed', buttonLabel: 'Hoàn thành' };
    case 'Completed':
    case 'Cancelled':
      return null;
  }
};

export const CANCEL_REASON_PRESETS: string[] = [
  'Khách hàng yêu cầu hủy đơn',
  'Cửa hàng hết nguyên liệu / mẫu bánh',
  'Không liên hệ được người nhận hàng',
  'Quá tải đơn hàng trong khung giờ yêu cầu',
  'Địa chỉ giao hàng ngoài phạm vi phục vụ',
];