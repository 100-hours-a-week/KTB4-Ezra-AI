import { apiFetch } from "@/utils/api";
import type { AuthUser, SigninDto, SignupDto, TokenResponseDto } from "./types";

export function login(dto: SigninDto) {
  return apiFetch<TokenResponseDto>("/auth/login", { method: "POST", body: dto });
}

export function signup(dto: SignupDto) {
  return apiFetch<AuthUser>("/users", { method: "POST", body: dto });
}

export function fetchMe() {
  return apiFetch<AuthUser>("/users/me", { auth: true });
}

export function logout() {
  return apiFetch<void>("/auth/logout", { method: "POST", auth: true });
}
