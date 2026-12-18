import { createContext, useContext } from 'react';
import type { LoginPayload, RegisterPayload } from '../../api/auth';
import type { UserProfile } from '../../types/storefront';

export interface AuthContextValue {
  user: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
