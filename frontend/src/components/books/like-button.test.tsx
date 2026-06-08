import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { screen } from '@testing-library/react';
import { LikeButton } from '@/components/books/like-button';
import { renderWithProviders } from '@/test/test-utils';

const mutateLike = vi.fn();
const mutateUnlike = vi.fn();

vi.mock('@/hooks/use-auth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@/hooks/use-books', () => ({
  useLikeBook: () => ({
    mutateAsync: mutateLike,
    isPending: false,
  }),
  useUnlikeBook: () => ({
    mutateAsync: mutateUnlike,
    isPending: false,
  }),
}));

vi.mock('@/components/shared/auth-login-prompt', () => ({
  AuthLoginPrompt: () => <span>Login to like</span>,
}));

import { useAuth } from '@/hooks/use-auth';

describe('LikeButton', () => {
  beforeEach(() => {
    mutateLike.mockReset();
    mutateUnlike.mockReset();
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: true,
      user: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
    });
  });

  it('renders the likes count for authenticated users', () => {
    renderWithProviders(
      <LikeButton bookId="OL45804W" isLiked={false} likesCount={5} />,
    );

    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('likes a book when clicked and not yet liked', async () => {
    const user = userEvent.setup();
    mutateLike.mockResolvedValue(undefined);

    renderWithProviders(
      <LikeButton bookId="OL45804W" isLiked={false} likesCount={2} />,
    );

    await user.click(screen.getByRole('button'));

    expect(mutateLike).toHaveBeenCalledWith('OL45804W');
    expect(mutateUnlike).not.toHaveBeenCalled();
  });

  it('unlikes a book when already liked', async () => {
    const user = userEvent.setup();
    mutateUnlike.mockResolvedValue(undefined);

    renderWithProviders(
      <LikeButton bookId="OL45804W" isLiked={true} likesCount={3} />,
    );

    await user.click(screen.getByRole('button'));

    expect(mutateUnlike).toHaveBeenCalledWith('OL45804W');
    expect(mutateLike).not.toHaveBeenCalled();
  });

  it('shows login prompt for guests', () => {
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: false,
      user: null,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
    });

    renderWithProviders(
      <LikeButton bookId="OL45804W" isLiked={false} likesCount={4} />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Login to like')).toBeInTheDocument();
  });
});
