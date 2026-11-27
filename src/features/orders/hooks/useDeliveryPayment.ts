import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { QUERY_KEY } from '@/constants/queryKey';
import { getErrorMessage } from '@/lib/helper';
import { DeliveryPaymentApi } from '../api/delivery-payment.api';
import type { ToggleMethodRequest } from '../type';

export const usePaymentMethods = (onlyActive: boolean = false) => {
  return useQuery({
    queryKey: [QUERY_KEY.PAYMENT_METHODS, onlyActive],
    queryFn: async () => {
      const response = await DeliveryPaymentApi.getPaymentMethods(onlyActive);
      return response.data;
    },
  });
};

export const useTogglePaymentMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, data }: { code: string; data?: ToggleMethodRequest }) =>
      DeliveryPaymentApi.togglePaymentMethod(code, data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Cập nhật phương thức thanh toán thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.PAYMENT_METHODS] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật phương thức thanh toán thất bại!'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật phương thức thanh toán thất bại!'));
    },
  });
};

export const useShippingMethods = (onlyActive: boolean = false) => {
  return useQuery({
    queryKey: [QUERY_KEY.SHIPPING_METHODS, onlyActive],
    queryFn: async () => {
      const response = await DeliveryPaymentApi.getShippingMethods(onlyActive);
      return response.data;
    },
  });
};

export const useToggleShippingMethod = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, data }: { code: string; data?: ToggleMethodRequest }) =>
      DeliveryPaymentApi.toggleShippingMethod(code, data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Cập nhật phương thức vận chuyển thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.SHIPPING_METHODS] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật phương thức vận chuyển thất bại!'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật phương thức vận chuyển thất bại!'));
    },
  });
};

