import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type {
  AdminOrderStatisticsDto,
  AdminUpdateOrderPaymentStatusRequest,
  AdminUpdateOrderStatusRequest,
  OrderDto,
  OrderSummaryDto,
  OrderSummaryParams,
  OrdersParams,
  OrdersResponse,
} from '../type';

export const OrderApi = {
  getAll: async (params: OrdersParams) => {
    const searchParams = new URLSearchParams();

    if (params.keyword) {
      searchParams.append('keyword', params.keyword.trim());
    }
    if (params.status) {
      searchParams.append('status', params.status);
    }
    if (params.paymentStatus) {
      searchParams.append('paymentStatus', params.paymentStatus);
    }
    if (params.fulfillmentType) {
      searchParams.append('fulfillmentType', params.fulfillmentType);
    }
    if (params.fromDate) {
      searchParams.append('fromDate', params.fromDate);
    }
    if (params.toDate) {
      searchParams.append('toDate', params.toDate);
    }
    if (params.userId) {
      searchParams.append('userId', params.userId);
    }
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append('pageSize', params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.ORDERS}?${queryString}` : ApiRoutes.ORDERS;
    return await callApi<OrdersResponse>(url);
  },

  getSummary: async (params: OrderSummaryParams = {}) => {
    const searchParams = new URLSearchParams();
    if (params.keyword) {
      searchParams.append('keyword', params.keyword.trim());
    }
    const queryString = searchParams.toString();
    const url = queryString
      ? `${ApiRoutes.ORDERS}/summary?${queryString}`
      : `${ApiRoutes.ORDERS}/summary`;
    return await callApi<OrderSummaryDto>(url);
  },

  getStatistics: async () => {
    const url = `${ApiRoutes.ORDERS}/statistics`;
    return await callApi<AdminOrderStatisticsDto>(url);
  },

  getById: async (id: number) => {
    const url = `${ApiRoutes.ORDERS}/${id}`;
    return await callApi<OrderDto>(url);
  },

  updateStatus: async (id: number, data: AdminUpdateOrderStatusRequest) => {
    const url = `${ApiRoutes.ORDERS}/${id}/status`;
    return await callApi<null>(url, data, 'patch');
  },

  updatePaymentStatus: async (id: number, data: AdminUpdateOrderPaymentStatusRequest) => {
    const url = `${ApiRoutes.ORDERS}/${id}/payment-status`;
    return await callApi<null>(url, data, 'patch');
  },
};

