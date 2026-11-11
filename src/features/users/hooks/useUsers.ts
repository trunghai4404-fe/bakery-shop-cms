import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { UserApi } from '../api/user.api';
import type { AssignUserRolesRequest, UsersParams } from '../type';
import { QUERY_KEY } from '@/constants/queryKey';
import { getErrorMessage } from '@/lib/helper';

export const useUsers = (params: UsersParams = {}) => {
  return useQuery({
    queryKey: [QUERY_KEY.USER, params],
    queryFn: async () => {
      const response = await UserApi.getAll(params);
      return response.data;
    },
  });
};

export const useAssignUserRoles = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: AssignUserRolesRequest }) =>
      UserApi.assignRoles(userId, data),
    onSuccess: (res) => {
      if (res?.success !== false) {
        message.success('Cập nhật vai trò người dùng thành công!');
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.USER] });
      } else {
        message.error(getErrorMessage(res, 'Cập nhật vai trò thất bại, vui lòng thử lại.'));
      }
    },
    onError: (error: unknown) => {
      message.error(getErrorMessage(error, 'Cập nhật vai trò thất bại, vui lòng thử lại.'));
    },
  });
};
