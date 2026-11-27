import { useQuery } from '@tanstack/react-query';
import { QUERY_KEY } from '@/constants/queryKey';
import { LocationsApi } from '../api/location.api';

const LOCATION_STALE_TIME = 30 * 60 * 1000;

export const useProvinces = () => {
  return useQuery({
    queryKey: [QUERY_KEY.LOCATION_PROVINCES],
    queryFn: async () => {
      const response = await LocationsApi.getProvinces();
      return response.data || [];
    },
    staleTime: LOCATION_STALE_TIME,
  });
};

export const useWardsByProvince = (provinceId?: number | null) => {
  return useQuery({
    queryKey: [QUERY_KEY.LOCATION_WARDS, provinceId],
    queryFn: async () => {
      if (!provinceId) return [];
      const response = await LocationsApi.getWards(provinceId);
      return response.data || [];
    },
    enabled: Boolean(provinceId),
    staleTime: LOCATION_STALE_TIME,
  });
};
