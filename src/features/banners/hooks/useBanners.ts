import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { BannersApi } from '../api/banner.api';
import type { BannersParams, CreateBannerRequest, ToggleBannerRequest, UpdateBannerRequest } from '../type';
import { BANNERS_QUERY_KEY, BANNER_DETAIL_QUERY_KEY } from '../constant';
import { getErrorMessage } from '@/lib/helper';

export const useBanners = (params: BannersParams) => {
  return useQuery({
    queryKey: [BANNERS_QUERY_KEY, params],
    queryFn: async () => {
      const response = await BannersApi.getAll(params);
      return response.data;
    },
  });
};

export const useBannerDetail = (id?: string | null) => {
  return useQuery({
    queryKey: [BANNER_DETAIL_QUERY_KEY, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await BannersApi.getDetail(id);
      return response.data;
    },
    enabled: Boolean(id),
  });
};

export const useCreateBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBannerRequest) => BannersApi.create(data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Tạo banner mới thành công!');
        queryClient.invalidateQueries({ queryKey: [BANNERS_QUERY_KEY] });
      } else {
        message.error(getErrorMessage(res, 'Tạo banner thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: any) => {
      message.error(getErrorMessage(error, 'Tạo banner thất bại, vui lòng thử lại.'));
    },
  });
};

export const useUpdateBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBannerRequest }) =>
      BannersApi.update(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật banner thành công!');
        queryClient.invalidateQueries({ queryKey: [BANNERS_QUERY_KEY] });
        queryClient.invalidateQueries({ queryKey: [BANNER_DETAIL_QUERY_KEY, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật banner thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: any) => {
      message.error(getErrorMessage(error, 'Cập nhật banner thất bại, vui lòng thử lại.'));
    },
  });
};

export const useToggleBannerActive = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data?: ToggleBannerRequest }) =>
      BannersApi.toggleActive(id, data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Cập nhật trạng thái banner thành công!');
        queryClient.invalidateQueries({ queryKey: [BANNERS_QUERY_KEY] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật trạng thái banner thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: any) => {
      message.error(getErrorMessage(error, 'Cập nhật trạng thái banner thất bại, vui lòng thử lại.'));
    },
  });
};

export const useDeleteBanner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => BannersApi.delete(id),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Xóa banner thành công!');
        queryClient.invalidateQueries({ queryKey: [BANNERS_QUERY_KEY] });
      } else {
        message.error(getErrorMessage(res, 'Xóa banner thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: any) => {
      message.error(getErrorMessage(error, 'Xóa banner thất bại, vui lòng thử lại.'));
    },
  });
};
