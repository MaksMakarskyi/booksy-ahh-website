import type { Role, User } from "@/lib/types";

const TOKEN_KEY = "hardware-hub.access_token";

export const EMAIL_DOMAIN = "@booksy.com";

type Claims = {
  sub: string;
  email: string;
  name: string;
  role: Role;
  exp: number;
};

export function readToken() {
  return globalThis.localStorage?.getItem(TOKEN_KEY) ?? null;
}

export function writeToken(token: string) {
  globalThis.localStorage?.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  globalThis.localStorage?.removeItem(TOKEN_KEY);
}

/**
 * The token is the API's statement about the user, not ours: the signature is
 * verified server side on every request. We read the claims only to render the
 * UI, so a tampered token buys nothing but a broken-looking dashboard.
 */
export function userFromToken(token: string): User | null {
  const claims = decodeClaims(token);
  if (!claims || claims.exp * 1000 <= Date.now()) {
    return null;
  }

  return {
    id: Number(claims.sub),
    email: claims.email,
    fullName: claims.name,
    role: claims.role,
    expiresAt: claims.exp * 1000,
  };
}

function decodeClaims(token: string): Claims | null {
  const payload = token.split(".")[1];
  if (!payload) {
    return null;
  }

  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json) as Claims;
  } catch {
    return null;
  }
}
