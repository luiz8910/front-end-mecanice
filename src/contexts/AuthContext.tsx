import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AppRole, AppUser } from "@/types";
import { setAccessToken } from "@/api/client";
import { fetchMe, login as apiLogin, logout as apiLogout } from "@/api/auth";

interface AuthContextType {
  user: AppUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: AppRole | null;
  isSeller: boolean;
  isMechanic: boolean;
  login: (email: string, password: string, allowedRoles?: AppRole[]) => Promise<AppUser>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USER_STORAGE_KEY = "current_user";
const TOKEN_STORAGE_KEY = "auth_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);

    if (!storedToken) {
      setIsLoading(false);
      return;
    }

    setAccessToken(storedToken);

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }

    try {
      const me = await fetchMe();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
      setUser(me);
    } catch {
      setAccessToken(null);
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const refreshMe = useCallback(async () => {
    const me = await fetchMe();
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(me));
    setUser(me);
  }, []);

  const login = useCallback(async (email: string, password: string, allowedRoles?: AppRole[]) => {
    const response = await apiLogin(email, password);

    if (allowedRoles && !allowedRoles.includes(response.user.role)) {
      throw new Error("Esta credencial pertence a outro tipo de acesso. Use a tela correta de login.");
    }

    setAccessToken(response.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
    setUser(response.user);
    return response.user;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    apiLogout();
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    user,
    isAuthenticated: !!user,
    isLoading,
    role: user?.role ?? null,
    isSeller: user?.role === "seller",
    isMechanic: user?.role === "mechanic",
    login,
    logout,
    refreshMe,
  }), [user, isLoading, login, logout, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
