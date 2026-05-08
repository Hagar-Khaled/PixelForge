import { apiFetch } from "./client";

export interface ApplyRequest {
  image_b64: string;
  filter: string;
  options?: Record<string, unknown>;
}

export interface ApplyResponse {
  filter: string;
  output_type: "image" | "text";
  image_b64?: string;
  ascii?: string;
}

export interface FiltersResponse {
  filters: string[];
}

export async function listFilters(): Promise<string[]> {
  const data = await apiFetch<FiltersResponse>("/filters");
  return Array.isArray(data.filters) ? data.filters : [];
}

export async function applyFilter(payload: ApplyRequest): Promise<ApplyResponse> {
  return apiFetch<ApplyResponse>("/apply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
