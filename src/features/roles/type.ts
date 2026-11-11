export interface PermissionItem {
  id: number;
  code: string;
  name: string;
  description?: string | null;
}

export interface RoleItem {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  isSystemRole?: boolean;
  permissions?: string[];
  createdAt?: string | null;
  createdBy?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

export interface RoleDetail {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  isSystemRole?: boolean;
  createdAt?: string | null;
  createdBy?: string | null;
  updatedAt?: string | null;
  updatedBy?: string | null;
  permissions: PermissionItem[];
}

export interface RolesParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PermissionsParams {
  search?: string;
  roleId?: number;
  page?: number;
  pageSize?: number;
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  description?: string | null;
  permissionIds?: number[];
}

export interface UpdateRoleRequest {
  name: string;
  description: string;
  permissionIds?: number[];
  permissionCodes?: string[];
}

export interface CreateRoleResponse {
  roleId: number;
}

export interface RolesResponse {
  items: RoleItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PermissionsResponse {
  items: PermissionItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
