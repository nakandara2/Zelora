import { apiClient } from "@/lib/api/client";
import type { AuthPayload, AuthTokens, UserProfile } from "@/types/api";

export function registerAccount(payload: {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}): Promise<AuthPayload> {
  return apiClient.post<AuthPayload>("/auth/register", payload);
}

export function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthPayload> {
  return apiClient.post<AuthPayload>("/auth/login", payload);
}

export function refreshSession(refreshToken: string): Promise<AuthTokens> {
  return apiClient.post<AuthTokens>("/auth/refresh", {
    refresh_token: refreshToken,
  });
}

export function logoutAccount(refreshToken: string): Promise<{ revoked: boolean }> {
  return apiClient.post<{ revoked: boolean }>("/auth/logout", {
    refresh_token: refreshToken,
  });
}

export function fetchMe(token: string): Promise<UserProfile> {
  return apiClient.get<UserProfile>("/users/me", { token });
}

export function updateMe(
  token: string,
  payload: { full_name?: string; phone?: string; avatar_url?: string },
): Promise<UserProfile> {
  return apiClient.patch<UserProfile>("/users/me", payload, { token });
}
