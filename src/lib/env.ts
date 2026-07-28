/**
 * Public environment configuration.
 * Secrets never belong in NEXT_PUBLIC_* variables.
 */

export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Zelora",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
} as const;
