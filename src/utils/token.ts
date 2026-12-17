import Cookies from "js-cookie";

export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

const authListeners = new Set<() => void>();

function notifyAuthListeners(): void {
  authListeners.forEach((listener) => listener());
}

export function subscribeAuthSession(listener: () => void): () => void {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

export interface AuthTokenPayload {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in?: number;
}

function getCookieOptions(): Cookies.CookieAttributes {
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";

  return {
    sameSite: "lax",
    secure: isHttps,
    path: "/",
  };
}

function decodeJwtExpiry(token: string): Date | undefined {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return undefined;
    const normalized = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalized)) as { exp?: unknown };
    if (typeof payload.exp === "number") {
      return new Date(payload.exp * 1000);
    }
  } catch {
    // Fallback to expires_in or default
  }
  return undefined;
}

export function saveAuthTokens(data: AuthTokenPayload): void {
  if (!data?.access_token) {
    throw new Error("Access token is missing");
  }

  const baseOptions = getCookieOptions();
  const accessExpiry =
    decodeJwtExpiry(data.access_token) ??
    (data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : 1);

  Cookies.set(ACCESS_TOKEN_COOKIE, data.access_token, {
    ...baseOptions,
    expires: accessExpiry,
  });

  if (data.refresh_token) {
    const refreshExpiry = decodeJwtExpiry(data.refresh_token) ?? 30;
    Cookies.set(REFRESH_TOKEN_COOKIE, data.refresh_token, {
      ...baseOptions,
      expires: refreshExpiry,
    });
  }

  notifyAuthListeners();
}

export function getAccessToken(): string | undefined {
  return Cookies.get(ACCESS_TOKEN_COOKIE);
}

export function getRefreshToken(): string | undefined {
  return Cookies.get(REFRESH_TOKEN_COOKIE);
}

export function hasAuthSession(): boolean {
  return Boolean(getAccessToken() || getRefreshToken());
}

export function clearAuthTokens(): void {
  const options = { path: "/" };
  Cookies.remove(ACCESS_TOKEN_COOKIE, options);
  Cookies.remove(REFRESH_TOKEN_COOKIE, options);
  notifyAuthListeners();
}
