import { apiClient } from "@/lib/api/client";
import type { HealthData } from "@/types/api";

export function fetchHealth(signal?: AbortSignal): Promise<HealthData> {
  return apiClient.get<HealthData>("/health", { signal });
}
