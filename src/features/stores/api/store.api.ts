import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type {
  StoreDto,
  StoresParams,
  StoresResponse,
  ToggleStoreRequest,
  ToggleStoreResponse,
  UpsertStoreRequest,
} from '../type';

export const StoresApi = {
  getAll: async (params: StoresParams) => {
    const searchParams = new URLSearchParams();
    if (params.search) {
      searchParams.append('search', params.search);
    }
    if (params.provinceId !== undefined) {
      searchParams.append('provinceId', params.provinceId.toString());
    }
    if (params.wardId !== undefined) {
      searchParams.append('wardId', params.wardId.toString());
    }
    if (params.isActive !== undefined) {
      searchParams.append('isActive', params.isActive.toString());
    }
    if (params.lat !== undefined) {
      searchParams.append('lat', params.lat.toString());
    }
    if (params.long !== undefined) {
      searchParams.append('long', params.long.toString());
    }
    if (params.radiusKm !== undefined) {
      searchParams.append('radiusKm', params.radiusKm.toString());
    }
    if (params.sortBy !== undefined) {
      searchParams.append('sortBy', params.sortBy);
    }
    if (params.isDescending !== undefined) {
      searchParams.append('isDescending', params.isDescending.toString());
    }
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append('pageSize', params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.STORES}?${queryString}` : ApiRoutes.STORES;
    return await callApi<StoresResponse>(url);
  },

  getDetail: async (id: number) => {
    const url = `${ApiRoutes.STORES}/${id}`;
    return await callApi<StoreDto>(url);
  },

  create: async (data: UpsertStoreRequest) => {
    const url = ApiRoutes.STORES;
    return await callApi<StoreDto>(url, data, 'post');
  },

  update: async (id: number, data: UpsertStoreRequest) => {
    const url = `${ApiRoutes.STORES}/${id}`;
    return await callApi<StoreDto>(url, data, 'put');
  },

  toggleActive: async (id: number, data?: ToggleStoreRequest) => {
    const url = `${ApiRoutes.STORES}/${id}/toggle`;
    return await callApi<ToggleStoreResponse>(url, data ?? {}, 'patch');
  },

  delete: async (id: number) => {
    const url = `${ApiRoutes.STORES}/${id}`;
    return await callApi<null>(url, undefined, 'delete');
  },
};
