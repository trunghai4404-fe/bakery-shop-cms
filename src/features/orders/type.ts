import type { PaginatedResponse } from '@/core/api-response';

export type FulfillmentType = 'Pickup' | 'Delivery';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'ReadyForPickup'
  | 'Shipping'
  | 'Completed'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Paid' | 'Failed' | 'Refunded';

export type OrderStatusFilter = OrderStatus | 'all';

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
}

export interface ShippingAddress {
  address: string;
  provinceId: number;
  wardId: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  variantId: number;
  variantName: string;
  productImageUrl?: string | null;
  quantity: number;
  price: number;
  discountPrice: number;
  discountPercent: number;
  finalPrice: number;
  totalItemPrice: number;

}

export interface OrderStore {
  id: number;
  name: string;
  address: string;
  provinceId: number;
  wardId: number;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  email?: string | null;
  openingHours?: string | null;
}

export interface OrderDto {
  id: number;
  orderCode: string;
  userId?: string | null;
  sessionId?: string | null;
  fulfillmentType: FulfillmentType;
  customerInfo: CustomerInfo;
  store?: OrderStore | null;
  shippingAddress?: ShippingAddress | null;
  shippingMethodCode?: string | null;
  shippingMethodName?: string | null;
  shippingFee: number;
  shippingFeeNote?: string | null;
  paymentMethodCode: string;
  paymentMethodName: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  note?: string | null;
  cancelReason?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  items: OrderItem[];
}

export type OrdersResponse = PaginatedResponse<OrderDto>;

export interface OrderSummaryDto {
  all: number;
  pending: number;
  confirmed: number;
  preparing: number;
  readyForPickup: number;
  shipping: number;
  completed: number;
  cancelled: number;
}

export interface AdminOrderStatisticsDto {
  totalOrders: number;
  pendingCount: number;
  confirmedCount: number;
  preparingCount: number;
  readyForPickupCount: number;
  shippingCount: number;
  completedCount: number;
  cancelledCount: number;
  todayRevenue: number;
  monthRevenue: number;
}

export interface OrdersParams {
  keyword?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  fulfillmentType?: FulfillmentType;
  fromDate?: string;
  toDate?: string;
  userId?: string;
  page?: number;
  pageSize?: number;
}

export interface OrderSummaryParams {
  keyword?: string;
}

export interface AdminUpdateOrderStatusRequest {
  status: OrderStatus;
  cancelReason?: string | null;
}

export interface AdminUpdateOrderPaymentStatusRequest {
  paymentStatus: PaymentStatus;
}

export interface PaymentMethodItem {
  code: string;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  isEnabled: boolean;
}

export interface ToggleMethodRequest {
  isEnabled?: boolean;
}

export interface ToggleMethodResponse {
  code: string;
  isEnabled: boolean;
}

export interface ShippingMethodItem {
  code: string;
  name: string;
  fee: number;
  feeDescription?: string | null;
  estimatedDeliveryTime?: string | null;
  isEnabled: boolean;
}

