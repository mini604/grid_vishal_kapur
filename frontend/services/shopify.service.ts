import { http } from "../lib/http";
import { API_ENDPOINTS } from "../lib/api";

export const getShopifyProducts = () =>
  http.get(API_ENDPOINTS.shopifyProducts);

export const searchShopifyProducts = (query: string) =>
  http.get(`${API_ENDPOINTS.shopifySearch}?query=${query}`);
