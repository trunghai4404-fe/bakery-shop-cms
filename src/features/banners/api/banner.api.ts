import { ApiRoutes } from "@/constants/api-routes";
import type {
  BannerItem,
  BannersParams,
  BannersResponse,
  CreateBannerRequest,
  ToggleBannerRequest,
  UpdateBannerRequest,
} from "../type";
import callApi from "@/core/handleApi";

export const BannersApi = {
  getAll: async (params: BannersParams) => {
    const searchParams = new URLSearchParams();
    if (params.search) {
      searchParams.append("search", params.search);
    }
    if (params.isActive !== undefined) {
      searchParams.append("isActive", params.isActive.toString());
    }
    if (params.status !== undefined) {
      searchParams.append("status", params.status.toString());
    }
    if (params.sortBy !== undefined) {
      searchParams.append("sortBy", params.sortBy);
    }
    if (params.isDescending !== undefined) {
      searchParams.append("isDescending", params.isDescending.toString());
    }
    if (params.page !== undefined) {
      searchParams.append("page", params.page.toString());
    }
    if (params.pageSize !== undefined) {
      searchParams.append("pageSize", params.pageSize.toString());
    }

    const queryString = searchParams.toString();
    const url = queryString ? `${ApiRoutes.BANNERS}?${queryString}` : ApiRoutes.BANNERS;
    return await callApi<BannersResponse>(url);
  },

  getDetail: async (id: string) => {
    const url = `${ApiRoutes.BANNERS}/${id}`;
    return await callApi<BannerItem>(url);
  },

  create: async (data: CreateBannerRequest) => {
    const url = ApiRoutes.BANNERS;
    return await callApi<BannerItem>(url, data, "post");
  },

  update: async (id: string, data: UpdateBannerRequest) => {
    const url = `${ApiRoutes.BANNERS}/${id}`;
    return await callApi<BannerItem>(url, data, "put");
  },

  toggleActive: async (id: string, data?: ToggleBannerRequest) => {
    const url = `${ApiRoutes.BANNERS}/${id}/toggle`;
    return await callApi<null>(url, data || {}, "patch");
  },

  delete: async (id: string) => {
    const url = `${ApiRoutes.BANNERS}/${id}`;
    return await callApi<null>(url, undefined, "delete");
  },
};
