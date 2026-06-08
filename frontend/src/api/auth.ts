import { apiClient } from '@/lib/axios';
import { getApiErrorMessage } from '@/lib/api-error';
import { mapUser, type ApiUser } from '@/lib/api-mappers';
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types';

interface LoginResponse {
  accessToken: string;
  user: ApiUser;
}

export async function login(request: LoginRequest): Promise<AuthResponse> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', request);
    return {
      token: data.accessToken,
      user: mapUser(data.user),
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function register(request: RegisterRequest): Promise<AuthResponse> {
  const { username, email, password, confirmPassword } = request;

  if (!username || !email || !password || !confirmPassword) {
    throw new Error('All fields are required');
  }

  if (password !== confirmPassword) {
    throw new Error('Passwords do not match');
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  try {
    await apiClient.post('/auth/register', {
      username: request.username,
      email: request.email,
      password: request.password,
    });
    return login({ username: request.username, password: request.password });
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  const trimmed = username.trim();
  if (trimmed.length < 3) {
    return false;
  }

  try {
    const { data } = await apiClient.get<{ available: boolean }>(
      '/auth/check-username',
      { params: { username: trimmed } },
    );
    return data.available;
  } catch {
    return false;
  }
}

export async function logout(): Promise<void> {
  // JWT is stateless — clearing client session is enough
}
