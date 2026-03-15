import type { AppUser } from "@/types";
import { getLoginPath } from "@/lib/authPaths";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9000";

const TOKEN_KEY = "auth_token";
const USER_KEY = "current_user";

export interface ApiRequestOptions extends RequestInit {
  includeAuthHeader?: boolean;
  handleUnauthorized?: boolean;
}

let accessToken: string | null = localStorage.getItem(TOKEN_KEY);

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getAccessToken() {
  return accessToken;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const {
    includeAuthHeader = true,
    handleUnauthorized = true,
    headers: customHeaders,
    ...fetchOptions
  } = options;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(includeAuthHeader && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(customHeaders || {}),
  };

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  });

  if (response.status === 401 && handleUnauthorized) {
    const storedUser = localStorage.getItem(USER_KEY);
    let loginPath = getLoginPath(undefined, window.location.pathname);

    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as AppUser;
        loginPath = getLoginPath(parsed.role, window.location.pathname);
      } catch {
        loginPath = getLoginPath(undefined, window.location.pathname);
      }
    }

    setAccessToken(null);
    localStorage.removeItem(USER_KEY);
    window.location.href = loginPath;
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  const responseText = await response.text();

  const parseJson = () => {
    if (!responseText) return null;
    try {
      return JSON.parse(responseText);
    } catch {
      return null;
    }
  };

  if (!response.ok) {
    const error = parseJson() as { detail?: string; message?: string } | null;
    throw new Error(error?.detail || error?.message || `Erro ${response.status}`);
  }

  if (!responseText) {
    return {} as T;
  }

  return (parseJson() ?? ({} as T)) as T;
}
