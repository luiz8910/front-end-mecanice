import type { AppUser, AuthLoginResponse } from "@/types";
import { getLoginPath } from "@/lib/authPaths";
import { apiRequest, setAccessToken } from "./client";

export async function login(email: string, password: string): Promise<AuthLoginResponse> {
  return apiRequest<AuthLoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchMe(): Promise<AppUser> {
  return apiRequest<AppUser>("/me");
}

export function logout() {
  const storedUser = localStorage.getItem("current_user");
  let loginPath = getLoginPath();

  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser) as AppUser;
      loginPath = getLoginPath(parsed.role);
    } catch {
      loginPath = getLoginPath();
    }
  }

  setAccessToken(null);
  localStorage.removeItem("current_user");
  window.location.href = loginPath;
}
