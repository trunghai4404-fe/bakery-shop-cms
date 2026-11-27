import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type {
  PaymentMethodItem,
  ShippingMethodItem,
  ToggleMethodRequest,
  ToggleMethodResponse,
} from '../type';

export const DeliveryPaymentApi = {
  getPaymentMethods: async (onlyActive: boolean = false) => {
    const url = ApiRoutes.PAYMENT_METHODS;
    return await callApi<PaymentMethodItem[]>(url, { onlyActive }, 'get');
  },

  togglePaymentMethod: async (code: string, data?: ToggleMethodRequest) => {
    const url = `${ApiRoutes.PAYMENT_METHODS}/${encodeURIComponent(code)}/toggle`;
    return await callApi<ToggleMethodResponse>(url, data ?? {}, 'patch');
  },

  getShippingMethods: async (onlyActive: boolean = false) => {
    const url = ApiRoutes.SHIPPING_METHODS;
    return await callApi<ShippingMethodItem[]>(url, { onlyActive }, 'get');
  },

  toggleShippingMethod: async (code: string, data?: ToggleMethodRequest) => {
    const url = `${ApiRoutes.SHIPPING_METHODS}/${encodeURIComponent(code)}/toggle`;
    return await callApi<ToggleMethodResponse>(url, data ?? {}, 'patch');
  },
};

