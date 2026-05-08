import { apiFetch } from "./client";

export interface SavedImageCreate {
  name: string;
  filter_name?: string | null;
  is_ascii?: boolean;
  ascii_text?: string | null;
  image_b64?: string | null;
}

export interface SavedImageRead {
  id: number;
  name: string;
  filter_name?: string | null;
  is_ascii: boolean;
  ascii_text?: string | null;
  image_b64?: string | null;
  created_at: string;
}

export async function listImages(token: string, includeData = true): Promise<SavedImageRead[]> {
  return apiFetch<SavedImageRead[]>(`/images?include_data=${includeData ? "true" : "false"}`, {
    token,
  });
}

export async function createImage(token: string, payload: SavedImageCreate): Promise<SavedImageRead> {
  return apiFetch<SavedImageRead>("/images", {
    method: "POST",
    token,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteImage(token: string, imageId: number): Promise<void> {
  await apiFetch<void>(`/images/${imageId}`, {
    method: "DELETE",
    token,
  });
}
