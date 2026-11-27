import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type { ProvinceDto, WardDto } from '../type';

export const LocationsApi = {
  getProvinces: async (keyword?: string) => {
    const searchParams = new URLSearchParams();
    if (keyword) {
      searchParams.append('keyword', keyword);
    }
    const queryString = searchParams.toString();
    const url = queryString
      ? `${ApiRoutes.LOCATIONS}/provinces?${queryString}`
      : `${ApiRoutes.LOCATIONS}/provinces`;
    return await callApi<ProvinceDto[]>(url);
  },

  getWards: async (provinceId: number, keyword?: string) => {
    const searchParams = new URLSearchParams();
    searchParams.append('provinceId', provinceId.toString());
    if (keyword) {
      searchParams.append('keyword', keyword);
    }
    const url = `${ApiRoutes.LOCATIONS}/wards?${searchParams.toString()}`;
    return await callApi<WardDto[]>(url);
  },
};
