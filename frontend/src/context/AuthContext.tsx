import React, { useEffect, useState } from "react";
import {
  tokenStore,
  onSessionExpired,
  USER_STORAGE_KEY,
} from "@/config/tokenStore";
import { authService } from "@/services/authService";
import { AuthContext, type StoredUser } from "./useAuth";

const readStoredUser = (): StoredUser | null => {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;

  try {
    const { accessToken, email, ...user } = JSON.parse(raw);
    if (accessToken !== undefined || email !== undefined) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    return user;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<StoredUser | null>(readStoredUser);

  useEffect(() => onSessionExpired(() => setUser(null)), []);

  const login = (userData: StoredUser, accessToken: string) => {
    tokenStore.set(accessToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    authService.logout().catch(() => {});
    tokenStore.clear();
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
