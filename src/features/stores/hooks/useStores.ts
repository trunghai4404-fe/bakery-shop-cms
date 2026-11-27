import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { QUERY_KEY } from '@/constants/queryKey';
import { getErrorMessage } from '@/lib/helper';
import { StoresApi } from '../api/store.api';
import type { StoresParams, ToggleStoreRequest, UpsertStoreRequest } from '../type';

export const useStores = (params: StoresParams) => {
  return useQuery({
    queryKey: [QUERY_KEY.STORES, params],
    queryFn: async () => {
      const response = await StoresApi.getAll(params);
      return response.data;
    },
  });
};

export const useStoreDetail = (id?: number | null) => {
  return useQuery({
    queryKey: [QUERY_KEY.STORE_DETAIL, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await StoresApi.getDetail(id);
      return response.data;
    },
    enabled: Boolean(id),
  });
};

export const useCreateStore = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpsertStoreRequest) => StoresApi.create(data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Tạo cửa hàng mới thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORES] });
      } else {
        message.error(getErrorMessage(res, 'Tạo cửa hàng thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Tạo cửa hàng thất bại, vui lòng thử lại.'));
    },
  });
};

export const useUpdateStore = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpsertStoreRequest }) =>
      StoresApi.update(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật cửa hàng thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORES] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORE_DETAIL, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật cửa hàng thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật cửa hàng thất bại, vui lòng thử lại.'));
    },
  });
};

export const useToggleStoreActive = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data?: ToggleStoreRequest }) =>
      StoresApi.toggleActive(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật trạng thái cửa hàng thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORES] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORE_DETAIL, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật trạng thái cửa hàng thất bại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật trạng thái cửa hàng thất bại.'));
    },
  });
};

export const useDeleteStore = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => StoresApi.delete(id),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Xóa cửa hàng thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.STORES] });
      } else {
        message.error(getErrorMessage(res, 'Xóa cửa hàng thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Xóa cửa hàng thất bại, vui lòng thử lại.'));
    },
  });
};
