import { createContext, useContext } from "react";

// Thông tin hiển thị lưu localStorage; access token chỉ nằm trong bộ nhớ (tokenStore)
export interface StoredUser {
  userId: number;
  username: string;
  email: string;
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
