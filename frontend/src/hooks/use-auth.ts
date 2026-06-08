import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '@/api';
import type { User } from '@/types/index';

interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, setUser, clearAuth, setLoading } = useAuthStore();

  const login = async (username: string, password: string): Promise<void> => {
    setLoading(true);
    try {
      const response = await apiLogin({ username, password });
      setUser(response.user, response.token);
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
  ): Promise<void> => {
    setLoading(true);
    try {
      const response = await apiRegister({ username, email, password, confirmPassword });
      setUser(response.user, response.token);
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      await apiLogout();
      clearAuth();
      queryClient.clear();
    } finally {
      setLoading(false);
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
  };
}
