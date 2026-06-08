import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { screen } from '@testing-library/react';
import { CommentList } from '@/components/comments/comment-list';
import { renderWithProviders } from '@/test/test-utils';
import type { Comment } from '@/types/index';

const refetch = vi.fn();

vi.mock('@/hooks/use-auth', () => ({
  useAuth: vi.fn(() => ({
    isAuthenticated: true,
    user: { id: 'user-1', username: 'reader', email: 'reader@library.local' },
    login: vi.fn(),
    logout: vi.fn(),
    isLoading: false,
  })),
}));

vi.mock('@/hooks/use-comments', () => ({
  useComments: vi.fn(),
}));

vi.mock('./comment-item', () => ({
  CommentItem: ({ comment }: { comment: Comment }) => (
    <div data-testid="comment-item">{comment.content}</div>
  ),
}));

import { useComments } from '@/hooks/use-comments';

const sampleComment: Comment = {
  id: 'comment-1',
  bookId: 'OL45804W',
  bookTitle: 'Test Book',
  userId: 'user-1',
  username: 'reader',
  avatarUrl: null,
  content: 'Great read!',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: null,
};

describe('CommentList', () => {
  beforeEach(() => {
    refetch.mockReset();
  });

  it('shows a loading skeleton while fetching', () => {
    vi.mocked(useComments).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch,
      isFetching: false,
    } as unknown as ReturnType<typeof useComments>);

    const { container } = renderWithProviders(
      <CommentList bookId="OL45804W" />,
    );

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('shows empty state when there are no comments', () => {
    vi.mocked(useComments).mockReturnValue({
      data: { data: [], total: 0, page: 1, pageSize: 5, totalPages: 1 },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as unknown as ReturnType<typeof useComments>);

    renderWithProviders(<CommentList bookId="OL45804W" />);

    expect(
      screen.getByText(/no comments yet/i),
    ).toBeInTheDocument();
  });

  it('renders comments when data is available', () => {
    vi.mocked(useComments).mockReturnValue({
      data: {
        data: [sampleComment],
        total: 1,
        page: 1,
        pageSize: 5,
        totalPages: 1,
      },
      isLoading: false,
      isError: false,
      refetch,
      isFetching: false,
    } as unknown as ReturnType<typeof useComments>);

    renderWithProviders(<CommentList bookId="OL45804W" />);

    expect(screen.getByText('1 comment')).toBeInTheDocument();
    expect(screen.getByTestId('comment-item')).toHaveTextContent('Great read!');
  });

  it('shows error state with retry action', async () => {
    const user = userEvent.setup();

    vi.mocked(useComments).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
      isFetching: false,
    } as unknown as ReturnType<typeof useComments>);

    renderWithProviders(<CommentList bookId="OL45804W" />);

    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    expect(screen.getAllByText(/failed to load comments/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
