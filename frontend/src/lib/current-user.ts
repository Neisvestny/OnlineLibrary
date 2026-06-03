import type { User } from '@/types';

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('auth_user');
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as User;
    return { ...parsed, avatarUrl: parsed.avatarUrl ?? null };
  } catch {
    return null;
  }
}

/** Logged-in user from localStorage, or null for guests. */
export function getCurrentUser(): User | null {
  return readStoredUser();
}

export function getCurrentUserId(): string | null {
  return getCurrentUser()?.id ?? null;
}

export function getCurrentUsername(): string | null {
  return getCurrentUser()?.username ?? null;
}

/** Requires authenticated session for API mutations. */
export function requireCurrentUser(): User {
  const user = getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}
