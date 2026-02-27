import { http } from "../lib/http";
import { API_ENDPOINTS } from "../lib/api";

export const getVideos = (collectionId: string) =>
  http.get(`${API_ENDPOINTS.videos}?collectionId=${collectionId}`);

export const uploadVideo = (formData: FormData) =>
  http.post(API_ENDPOINTS.videos, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateVideo = (id: string, formData: FormData) =>
  http.put(`${API_ENDPOINTS.videos}/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteVideo = (id: string) =>
  http.delete(`${API_ENDPOINTS.videos}/${id}`);

export const tagProducts = (videoId: string, products: any[]) =>
  http.patch(`${API_ENDPOINTS.videos}/${videoId}/products`, {
    products,
  });
