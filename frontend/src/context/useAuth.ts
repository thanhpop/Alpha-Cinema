import { createContext, useContext } from "react";

export interface StoredUser {
  userId: number;
  username: string;
  role: string;
}

interface AuthContextType {
  user: StoredUser | null;
  login: (userData: StoredUser, accessToken: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
