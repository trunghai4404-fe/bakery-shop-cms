import { ApiRoutes } from '@/constants/api-routes';
import callApi from '@/core/handleApi';
import type {
  CreateRoleRequest,
  CreateRoleResponse,
  PermissionsParams,
  PermissionsResponse,
  RoleDetail,
  RolesParams,
  RolesResponse,
  UpdateRoleRequest,
} from '../type';

export const RoleApi = {
  getAll: async (params: RolesParams) => {
    const searchParams = new URLSearchParams();
    if (params.search) {
      searchParams.append('search', params.search.trim());
    }
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append('pageSize', params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.ROLES}?${queryString}` : ApiRoutes.ROLES;
    return await callApi<RolesResponse>(url);
  },

  getById: async (id: number) => {
    const url = `${ApiRoutes.ROLES}/${id}`;
    return await callApi<RoleDetail>(url);
  },

  create: async (data: CreateRoleRequest) => {
    return await callApi<CreateRoleResponse>(ApiRoutes.ROLES, data, 'post');
  },

  update: async (id: number, data: UpdateRoleRequest) => {
    const url = `${ApiRoutes.ROLES}/${id}`;
    return await callApi<CreateRoleResponse>(url, data, 'put');
  },

  delete: async (id: number) => {
    const url = `${ApiRoutes.ROLES}/${id}`;
    return await callApi<null>(url, undefined, 'delete');
  },

  getPermissions: async (params: PermissionsParams = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) {
      searchParams.append('search', params.search.trim());
    }
    if (params.roleId !== undefined) {
      searchParams.append('roleId', params.roleId.toString());
    }
    if (params.page !== undefined) {
      searchParams.append('page', params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append('pageSize', params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.PERMISSIONS}?${queryString}` : ApiRoutes.PERMISSIONS;
    return await callApi<PermissionsResponse>(url);
  },
};
