import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as api from "../lib/authApi";
import type { PublicUser, ProfilePatch, RegisterInput } from "../lib/authApi";

interface AuthValue {
  user: PublicUser | null;
  ready: boolean;
  login: (name: string, password: string) => Promise<void>;
  loginWithGoogle: (email: string) => void;
  register: (input: RegisterInput) => Promise<PublicUser>;
  startSession: (user: PublicUser) => void;
  logout: () => void;
  updateProfile: (patch: ProfilePatch) => void;
  changePassword: (current: string, next: string) => Promise<void>;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.ensureSeed().then(() => {
      const id = api.getSessionUserId();
      setUser(id ? api.getUser(id) : null);
      setReady(true);
    });
  }, []);

  const startSession = useCallback((u: PublicUser) => {
    api.setSessionUserId(u.id);
    setUser(u);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      startSession,
      login: async (name, password) => startSession(await api.login(name, password)),
      loginWithGoogle: (email) => startSession(api.loginWithGoogle(email)),
      register: (input) => api.register(input),
      logout: () => { api.clearSession(); setUser(null); },
      updateProfile: (patch) => {
        if (user) setUser(api.updateProfile(user.id, patch));
      },
      changePassword: async (current, next) => {
        if (user) await api.changePassword(user.id, current, next);
      },
      deleteAccount: () => {
        if (user) api.deleteAccount(user.id);
        api.clearSession();
        setUser(null);
      },
    }),
    [user, ready, startSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}
