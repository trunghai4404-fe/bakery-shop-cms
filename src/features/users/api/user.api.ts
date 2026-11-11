import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type {
  AssignUserRolesRequest,
  UsersParams,
  UsersResponse,
} from '../type';

export const UserApi = {
  getAll: async (params: UsersParams = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) {
      searchParams.append('search', params.search.trim());
    }
    if (params.roleId !== undefined) {
      searchParams.append('roleId', params.roleId.toString());
    }
    if (params.roleCode) {
      searchParams.append('roleCode', params.roleCode.trim());
    }
    if (params.isDeleted !== undefined) {
      searchParams.append('isDeleted', params.isDeleted.toString());
    }
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append('pageSize', params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.USERS}?${queryString}` : ApiRoutes.USERS;
    return await callApi<UsersResponse>(url);
  },

  assignRoles: async (userId: string, data: AssignUserRolesRequest) => {
    const url = `${ApiRoutes.USERS}/${userId}/roles`;
    return await callApi<null>(url, data, 'put');
  },
};
