"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { ApiError, createApiClient } from "@/lib/api";
import { clearToken, readToken, userFromToken, writeToken } from "@/lib/auth";
import type { User } from "@/lib/types";

type Session = { token: string; user: User };

type AuthValue = {
  status: "loading" | "authenticated" | "unauthenticated";
  user: User | null;
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [restored, setRestored] = useState(false);

  const signOut = useCallback(() => {
    clearToken();
    setSession(null);
  }, []);

  // The stored token is client-only, so the session can only be restored after mount.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const token = readToken();
    const user = token ? userFromToken(token) : null;

    if (token && !user) {
      clearToken();
    }
    if (token && user) {
      setSession({ token, user });
    }

    setRestored(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!session) {
      return;
    }

    const timer = setTimeout(signOut, session.user.expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [session, signOut]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { access_token } = await createApiClient(null).createSession(
      email,
      password,
    );

    const user = userFromToken(access_token);
    if (!user) {
      throw new ApiError(0, "The server returned an unusable access token.");
    }

    writeToken(access_token);
    setSession({ token: access_token, user });
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      status: !restored
        ? "loading"
        : session
          ? "authenticated"
          : "unauthenticated",
      user: session?.user ?? null,
      token: session?.token ?? null,
      signIn,
      signOut,
    }),
    [restored, session, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return value;
}

export function useApi() {
  const { token, signOut } = useAuth();
  return useMemo(() => createApiClient(token, signOut), [token, signOut]);
}
