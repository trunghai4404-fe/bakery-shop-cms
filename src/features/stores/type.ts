import type { PaginatedResponse } from '@/core/api-response';

export interface ProvinceDto {
  id: number;
  name: string;
  fullName: string;
  divisionType: string;
  codename: string;
  phoneCode?: number | null;
}

export interface WardDto {
  id: number;
  districtId: number;
  name: string;
  fullName: string;
  divisionType: string;
  codename: string;
}

export interface StoreDto {
  id: number;
  name: string;
  address: string;
  provinceId: number;
  wardId: number;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  email?: string | null;
  openingHours?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  lastModifiedAt?: string | null;
}

export type StoresResponse = PaginatedResponse<StoreDto>;

export interface StoresParams {
  search?: string;
  provinceId?: number;
  wardId?: number;
  isActive?: boolean;
  lat?: number;
  long?: number;
  radiusKm?: number;
  sortBy?: string;
  isDescending?: boolean;
  page?: number;
  pageSize?: number;
}

export interface UpsertStoreRequest {
  name: string;
  address: string;
  provinceId: number;
  wardId: number;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  email?: string | null;
  openingHours?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface ToggleStoreRequest {
  isActive?: boolean | null;
}

export interface ToggleStoreResponse {
  id: number;
  isActive: boolean;
}
