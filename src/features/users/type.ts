export interface UserItem {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  avatar?: string | null;
  isActive: boolean;
  createdAt?: string | null;
  isDeleted: boolean;
  roleCode?: string[];
}

export interface UsersParams {
  search?: string;
  roleId?: number;
  roleCode?: string;
  isDeleted?: boolean;
  page?: number;
  pageSize?: number;
}

export interface UsersResponse {
  items: UserItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface AssignUserRolesRequest {
  roleIds?: number[];
  roleCodes?: string[];
}
