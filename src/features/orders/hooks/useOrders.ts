import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { QUERY_KEY } from '@/constants/queryKey';
import { getErrorMessage } from '@/lib/helper';
import { OrderApi } from '../api/order.api';
import type {
  AdminUpdateOrderPaymentStatusRequest,
  AdminUpdateOrderStatusRequest,
  OrderSummaryParams,
  OrdersParams,
} from '../type';

export const useOrders = (params: OrdersParams) => {
  return useQuery({
    queryKey: [QUERY_KEY.ORDERS, params],
    queryFn: async () => {
      const response = await OrderApi.getAll(params);
      return response.data;
    },
  });
};

export const useOrderSummary = (params: OrderSummaryParams = {}) => {
  return useQuery({
    queryKey: [QUERY_KEY.ORDER_SUMMARY, params],
    queryFn: async () => {
      const response = await OrderApi.getSummary(params);
      return response.data;
    },
  });
};

export const useOrderStatistics = () => {
  return useQuery({
    queryKey: [QUERY_KEY.ORDER_STATISTICS],
    queryFn: async () => {
      const response = await OrderApi.getStatistics();
      return response.data;
    },
  });
};

export const useOrderDetail = (id?: number | null) => {
  return useQuery({
    queryKey: [QUERY_KEY.ORDER_DETAIL, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await OrderApi.getById(id);
      return response.data;
    },
    enabled: Boolean(id),
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AdminUpdateOrderStatusRequest }) =>
      OrderApi.updateStatus(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật trạng thái đơn hàng thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDERS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDER_SUMMARY] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDER_STATISTICS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDER_DETAIL, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật trạng thái đơn hàng thất bại!'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật trạng thái đơn hàng thất bại!'));
    },
  });
};

export const useUpdateOrderPaymentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AdminUpdateOrderPaymentStatusRequest }) =>
      OrderApi.updatePaymentStatus(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật trạng thái thanh toán thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDERS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ORDER_DETAIL, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật trạng thái thanh toán thất bại!'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật trạng thái thanh toán thất bại!'));
    },
  });
};

