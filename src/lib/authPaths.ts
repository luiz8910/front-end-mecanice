import type { AppRole } from "@/types";

export function getHomePath(role: AppRole) {
  if (role === "mechanic") {
    return "/threads";
  }

  return "/inbox";
}

export function inferRoleFromPath(pathname: string): AppRole | null {
  if (pathname.startsWith("/threads") || pathname.startsWith("/mechanic")) {
    return "mechanic";
  }

  if (
    pathname.startsWith("/inbox") ||
    pathname.startsWith("/quotes") ||
    pathname.startsWith("/seller")
  ) {
    return "seller";
  }

  return null;
}

export function getLoginPath(role?: AppRole | null, pathname?: string) {
  const resolvedRole = role ?? (pathname ? inferRoleFromPath(pathname) : null);

  if (resolvedRole === "mechanic") {
    return "/mechanic/login";
  }

  return "/login";
}
