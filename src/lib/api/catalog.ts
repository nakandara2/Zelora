import { apiClient } from "@/lib/api/client";
import type { Category, Product, ProductList } from "@/types/api";

export function fetchCategories(): Promise<Category[]> {
  return apiClient.get<Category[]>("/categories");
}

export function fetchProducts(params?: {
  category_slug?: string;
  search?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
}): Promise<ProductList> {
  const query = new URLSearchParams();
  if (params?.category_slug) query.set("category_slug", params.category_slug);
  if (params?.search) query.set("search", params.search);
  if (params?.featured !== undefined) {
    query.set("featured", String(params.featured));
  }
  if (params?.sort) query.set("sort", params.sort);
  if (params?.page) query.set("page", String(params.page));
  if (params?.page_size) query.set("page_size", String(params.page_size));
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiClient.get<ProductList>(`/products${suffix}`);
}

export function fetchProduct(slug: string): Promise<Product> {
  return apiClient.get<Product>(`/products/${slug}`);
}
