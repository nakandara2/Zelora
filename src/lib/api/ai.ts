import { apiClient } from "@/lib/api/client";
import type { TryOnResult, UploadResult } from "@/types/api";

export function uploadImage(
  token: string,
  file: File,
  purpose: "selfie" | "avatar" | "product" = "selfie",
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("purpose", purpose);
  return apiClient.upload<UploadResult>("/uploads/images", formData, { token });
}

export type ClothType = "upper" | "lower" | "overall" | "inner" | "outer";

export function createTryOn(
  token: string,
  payload: {
    selfie_url: string;
    product_id: string;
    sku?: string;
    cloth_type?: ClothType;
    generate_3d?: boolean;
  },
): Promise<TryOnResult> {
  return apiClient.post<TryOnResult>("/ai/try-on", payload, { token });
}

export function fetchTryOns(
  token: string,
): Promise<{ items: TryOnResult[]; total: number }> {
  return apiClient.get<{ items: TryOnResult[]; total: number }>("/ai/try-on", {
    token,
  });
}
