import { env } from "@/lib/env";
import { ApiClientError } from "@/lib/api/errors";
import type { ApiResponse } from "@/types/api";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string | null;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function assertSuccess<T>(
  response: Response,
  payload: ApiResponse<T> | null,
): T {
  if (!response.ok) {
    if (payload && "success" in payload && payload.success === false) {
      throw new ApiClientError(response.status, payload.error);
    }
    throw new ApiClientError(response.status, {
      code: "http_error",
      message: response.statusText || "Request failed",
    });
  }

  if (!payload || !("success" in payload) || payload.success !== true) {
    throw new ApiClientError(response.status, {
      code: "invalid_response",
      message: "Unexpected API response shape",
    });
  }

  return payload.data;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, token, headers, signal } = options;

  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");

  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    credentials: "include",
  });

  const payload = (await parseJsonSafe(response)) as ApiResponse<T> | null;
  return assertSuccess(response, payload);
}

export async function apiUpload<T>(
  path: string,
  formData: FormData,
  options: Omit<RequestOptions, "method" | "body"> = {},
): Promise<T> {
  const { token, headers, signal } = options;
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    method: "POST",
    headers: requestHeaders,
    body: formData,
    signal,
    credentials: "include",
  });

  const payload = (await parseJsonSafe(response)) as ApiResponse<T> | null;
  return assertSuccess(response, payload);
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "POST", body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "PUT", body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => apiRequest<T>(path, { ...options, method: "PATCH", body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),

  upload: apiUpload,
};
