import { ENV } from "./env";

const BASE_API = ENV.API_URL;
const API = "/api";
const version = "/v1";

const BASE_URL = `${BASE_API}${API}${version}`;

export const ApiRoutes = {
    AUTH: `${BASE_URL}/auth`,
    REFRESH_TOKEN: `${BASE_URL}/auth/refresh-token`,
    ME: `${BASE_URL}/users/me`,
    CATEGORIES: `${BASE_URL}/categories`,
    PRODUCTS: `${BASE_URL}/products`,
    CONTENTS: `${BASE_URL}/contents`,
    BANNERS: `${BASE_URL}/banners`,
    ROLES: `${BASE_URL}/roles`,
    PERMISSIONS: `${BASE_URL}/permissions`,
    USERS: `${BASE_URL}/users`,
    ORDERS: `${BASE_URL}/orders`,
    STORES: `${BASE_URL}/stores`,
    LOCATIONS: `${BASE_URL}/locations`,
    PAYMENT_METHODS: `${BASE_URL}/payment-methods`,
    SHIPPING_METHODS: `${BASE_URL}/shipping-methods`,
};