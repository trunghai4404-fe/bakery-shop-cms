import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { RoleApi } from '../api/role.api';
import type {
  CreateRoleRequest,
  PermissionsParams,
  RolesParams,
  UpdateRoleRequest,
} from '../type';
import { QUERY_KEY } from '@/constants/queryKey';
import { getErrorMessage } from '@/lib/helper';

export const useRoles = (params: RolesParams) => {
  return useQuery({
    queryKey: [QUERY_KEY.ROLES, params],
    queryFn: async () => {
      const response = await RoleApi.getAll(params);
      return response.data;
    },
  });
};

export const useRoleDetail = (id?: number | null) => {
  return useQuery({
    queryKey: [QUERY_KEY.ROLE_DETAIL, id],
    queryFn: async () => {
      if (!id) return null;
      const response = await RoleApi.getById(id);
      return response.data;
    },
    enabled: Boolean(id),
  });
};

export const usePermissions = (params: PermissionsParams = { pageSize: 100 }) => {
  return useQuery({
    queryKey: [QUERY_KEY.PERMISSIONS, params],
    queryFn: async () => {
      const response = await RoleApi.getPermissions(params);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRoleRequest) => RoleApi.create(data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Tạo vai trò mới thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ROLES] });
      } else {
        message.error(getErrorMessage(res, 'Tạo vai trò thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Tạo vai trò thất bại, vui lòng thử lại.'));
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateRoleRequest }) =>
      RoleApi.update(id, data),
    onSuccess: (res, variables) => {
      if (res?.success !== false) {
        message.success('Cập nhật vai trò thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ROLES] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ROLE_DETAIL, variables.id] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật vai trò thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật vai trò thất bại, vui lòng thử lại.'));
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => RoleApi.delete(id),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Xóa vai trò thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.ROLES] });
      } else {
        message.error(getErrorMessage(res, 'Xóa vai trò thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Xóa vai trò thất bại, vui lòng thử lại.'));
    },
  });
};
