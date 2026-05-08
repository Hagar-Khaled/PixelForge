import { apiFetch } from "./client";

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
  access_expires_in: number;
  refresh_expires_in: number;
  device_id?: string | null;
}

export interface UserRead {
  id: number;
  email: string;
  created_at: string;
}

export interface UserProfileRead {
  id: number;
  display_name?: string | null;
  bio?: string | null;
  avatar_b64?: string | null;
}

export interface UserProfileUpdate {
  display_name?: string | null;
  bio?: string | null;
  avatar_b64?: string | null;
}

export async function registerUser(email: string, password: string): Promise<UserRead> {
  return apiFetch<UserRead>("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
}

export async function loginUser(email: string, password: string): Promise<TokenPair> {
  const body = new URLSearchParams();
  body.set("username", email);
  body.set("password", password);

  return apiFetch<TokenPair>("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
}

export async function logoutUser(refreshToken: string | null): Promise<void> {
  if (!refreshToken) {
    return;
  }
  await apiFetch<void>("/auth/logout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export async function refreshTokens(refreshToken: string): Promise<TokenPair> {
  return apiFetch<TokenPair>("/auth/refresh", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export async function getMe(token: string): Promise<UserRead> {
  return apiFetch<UserRead>("/users/me", { token });
}

export async function getProfile(token: string): Promise<UserProfileRead> {
  return apiFetch<UserProfileRead>("/profiles/me", { token });
}

export async function updateProfile(
  token: string,
  payload: UserProfileUpdate,
): Promise<UserProfileRead> {
  return apiFetch<UserProfileRead>("/profiles/me", {
    method: "PUT",
    token,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
