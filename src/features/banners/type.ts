import type { PaginatedResponse } from "@/core/api-response";

export const BannerActionType = {
  None: 0,
  ExternalLink: 1,
  InternalRoute: 2,
  Product: 3,
  Category: 4,
  Promotion: 5,
  ApplyVoucher: 6,
} as const;

export type BannerActionType = (typeof BannerActionType)[keyof typeof BannerActionType];

export const BannerStatus = {
  Inactive: 0,
  Active: 1,
  Scheduled: 2,
  Expired: 3,
} as const;

export type BannerStatus = (typeof BannerStatus)[keyof typeof BannerStatus];

export interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  actionType: string;
  actionTypeValue: number;
  targetValue?: string | null;
  openInNewTab: boolean;
  isActive: boolean;
  status: string;
  statusValue: number;
  sortOrder: number;
  startDate?: string | null;
  endDate?: string | null;
  metadata?: string | null;
  createdAt: string;
  lastModifiedAt?: string | null;
}

export interface BannersParams {
  search?: string;
  isActive?: boolean;
  status?: number;
  sortBy?: string;
  isDescending?: boolean;
  page?: number;
  pageSize?: number;
}

export type BannersResponse = PaginatedResponse<BannerItem>;

export interface CreateBannerRequest {
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  actionType: number;
  targetValue?: string | null;
  openInNewTab?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  startDate?: string | null;
  endDate?: string | null;
  metadata?: string | null;
}

export type UpdateBannerRequest = CreateBannerRequest;

export interface ToggleBannerRequest {
  isActive?: boolean;
}
