export const paths = {
  home: '/',
  login: '/login',
  register: '/register',
  bookDetail: (bookId: string) => `/books/${bookId}`,
  dashboard: '/dashboard',
  dashboardLikes: '/dashboard/likes',
  dashboardReadingList: '/dashboard/reading-list',
  dashboardComments: '/dashboard/comments',
  dashboardSearch: '/dashboard/search',
} as const;
