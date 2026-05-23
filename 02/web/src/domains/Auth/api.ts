import { apiRequest } from "@/lib/api-client";
import { clearAccessToken, writeAccessToken } from "@/lib/access-token";

export type SignupRequest = {
  email: string;
  nickname: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type UserResponse = {
  id: number;
  email: string;
  nickname: string;
  created_at: string;
};

export type TokenResponse = {
  access_token: string;
  expires_at: string;
};

export async function signupRequest(values: SignupRequest): Promise<UserResponse> {
  return apiRequest<UserResponse>("/users", {
    method: "POST",
    body: values,
  });
}

export async function loginRequest(values: LoginRequest): Promise<TokenResponse> {
  const tokenResponse = await apiRequest<TokenResponse>("/auth/login", {
    method: "POST",
    body: values,
  });
  writeAccessToken({
    token: tokenResponse.access_token,
    expiresAt: new Date(tokenResponse.expires_at),
  });
  return tokenResponse;
}

export async function logoutRequest(): Promise<void> {
  try {
    await apiRequest<void>("/auth/logout", { method: "POST", auth: true });
  } finally {
    clearAccessToken();
  }
}

export async function getMeRequest(): Promise<UserResponse> {
  return apiRequest<UserResponse>("/users/me", { auth: true });
}

export type UpdateMeRequest = {
  email?: string;
  nickname?: string;
};

export async function updateMeRequest(
  values: UpdateMeRequest,
): Promise<UserResponse> {
  return apiRequest<UserResponse>("/users/me", {
    method: "PATCH",
    body: values,
    auth: true,
  });
}

export async function deleteMeRequest(): Promise<void> {
  await apiRequest<void>("/users/me", { method: "DELETE", auth: true });
  clearAccessToken();
}
