import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Home,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Sun,
  User,
  MessageSquare,
  Heart,
} from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { useAuthStore } from '@/store/auth-store';
import { useThemeStore } from '@/store/theme-store';
import { useDebounce } from '@/hooks/use-debounce';
import { searchBooks } from '@/api/books';
import { isCommandPaletteShortcut } from '@/lib/keyboard-shortcuts';
import { paths } from '@/routes/paths';
import type { Book } from '@/types';

interface CommandResult {
  id: string;
  label: string;
  description?: string;
  category: 'navigation' | 'actions' | 'search';
  icon: React.ReactNode;
  onSelect: () => void;
  highlight?: boolean;
}

interface BookResult extends Omit<CommandResult, 'id' | 'onSelect'> {
  id: string;
  book: Book;
  onSelect: () => void;
}

type CombinedResult = CommandResult | BookResult;

function highlightText(text: string, query: string): JSX.Element {
  if (!query) return <>{text}</>;

  const parts = text.split(new RegExp(`(${query})`, 'gi'));

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={index} className="bg-amber-300/30 font-medium text-amber-600 dark:text-amber-400">
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export function CommandPalette(): JSX.Element {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { isAuthenticated, clearAuth } = useAuthStore();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 200);

  const { data: searchData } = useQuery({
    queryKey: ['command-palette-search', debouncedQuery],
    queryFn: () => searchBooks({ q: debouncedQuery, page: 1, pageSize: 8 }),
    enabled: debouncedQuery.trim().length >= 2,
    staleTime: 30_000,
  });

  // Navigation items
  const navigationItems: CommandResult[] = [
    {
      id: 'nav-home',
      label: 'Home',
      category: 'navigation',
      icon: <Home className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.home);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      category: 'navigation',
      icon: <LayoutDashboard className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboard);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-profile',
      label: 'Profile',
      category: 'navigation',
      icon: <User className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboard);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-reading-list',
      label: 'Reading List',
      category: 'navigation',
      icon: <BookOpen className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboardReadingList);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-likes',
      label: 'My Likes',
      category: 'navigation',
      icon: <Heart className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboardLikes);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-comments',
      label: 'Comment History',
      category: 'navigation',
      icon: <MessageSquare className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboardComments);
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'nav-search',
      label: 'Book Search',
      category: 'navigation',
      icon: <Search className="h-4 w-4" />,
      onSelect: () => {
        navigate(paths.dashboardSearch);
        setCommandPaletteOpen(false);
      },
    },
  ];

  // Action items
  const actionItems: CommandResult[] = [
    {
      id: 'action-theme-light',
      label: 'Light Theme',
      description: 'Switch to light mode',
      category: 'actions',
      icon: <Sun className="h-4 w-4" />,
      onSelect: () => {
        useThemeStore.getState().setTheme('light');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'action-theme-dark',
      label: 'Dark Theme',
      description: 'Switch to dark mode',
      category: 'actions',
      icon: <Moon className="h-4 w-4" />,
      onSelect: () => {
        useThemeStore.getState().setTheme('dark');
        setCommandPaletteOpen(false);
      },
    },
  ];

  if (isAuthenticated) {
    actionItems.push({
      id: 'action-signout',
      label: 'Sign Out',
      description: 'Log out from your account',
      category: 'actions',
      icon: <LogOut className="h-4 w-4" />,
      onSelect: () => {
        clearAuth();
        queryClient.clear();
        setCommandPaletteOpen(false);
        navigate(paths.home);
      },
    });
  }

  const searchResults: BookResult[] = debouncedQuery.trim().length >= 2
    ? (searchData?.data ?? []).map((book) => ({
        id: `book-${book.id}`,
        label: book.title,
        category: 'search' as const,
        book,
        icon: <BookOpen className="h-4 w-4" />,
        onSelect: () => {
          navigate(paths.bookDetail(book.id));
          setCommandPaletteOpen(false);
        },
      }))
    : [];

  // Combine all results
  let allResults: CombinedResult[] = [];
  if (!debouncedQuery) {
    allResults = [...navigationItems, ...actionItems];
  } else {
    // When searching, prioritize search results
    if (searchResults.length > 0) {
      allResults = searchResults;
    } else {
      // If no book results, show navigation items that match
      const matchedNav = navigationItems.filter((item) =>
        item.label.toLowerCase().includes(debouncedQuery.toLowerCase()),
      );
      allResults = [...matchedNav, ...actionItems];
    }
  }

  // Group results by category for display
  const groupedResults = {
    navigation: allResults.filter((r) => r.category === 'navigation'),
    search: allResults.filter((r) => r.category === 'search'),
    actions: allResults.filter((r) => r.category === 'actions'),
  };

  const displayResults = [
    ...groupedResults.navigation,
    ...groupedResults.search,
    ...groupedResults.actions,
  ];

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCommandPaletteShortcut(e)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
        if (!commandPaletteOpen) {
          setQuery('');
          setSelectedIndex(0);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  // Focus input when opened
  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [commandPaletteOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, displayResults.length));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + Math.max(1, displayResults.length)) % Math.max(1, displayResults.length));
        break;
      case 'Enter':
        e.preventDefault();
        if (displayResults[selectedIndex]) {
          displayResults[selectedIndex].onSelect();
        }
        break;
      case 'Escape':
        e.preventDefault();
        setCommandPaletteOpen(false);
        break;
      default:
        break;
    }
  };

  const isBookResult = (result: CombinedResult): result is BookResult => {
    return 'book' in result;
  };

  return (
    <Dialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <DialogContent className="overflow-hidden rounded-xl border-0 p-0 shadow-2xl">
        <div className="w-full max-w-2xl bg-background">
          {/* Search Input */}
          <div className="border-b border-border/40 bg-background px-4 py-3">
            <div className="relative flex items-center">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={inputRef}
                type="text"
                placeholder="Search commands, pages, books..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                className="border-0 bg-transparent pl-10 pr-4 py-2 text-sm focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Results */}
          <ScrollArea className="h-[400px] w-full">
            {displayResults.length > 0 ? (
              <div className="px-2 py-2">
                {/* Navigation Section */}
                {groupedResults.navigation.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Navigation
                    </div>
                    {groupedResults.navigation.map((result) => {
                      const globalIndex = displayResults.indexOf(result);
                      return (
                        <button
                          key={result.id}
                          onClick={() => result.onSelect()}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={cn(
                            'relative mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-75',
                            globalIndex === selectedIndex
                              ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                              : 'text-foreground hover:bg-muted/50',
                          )}
                        >
                          <div className="flex h-5 w-5 items-center justify-center flex-shrink-0 text-muted-foreground">
                            {result.icon}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="font-medium">{result.label}</div>
                            {result.description && (
                              <div className="text-xs text-muted-foreground">{result.description}</div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Search Results Section */}
                {groupedResults.search.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Books
                    </div>
                    {groupedResults.search.map((result) => {
                      const globalIndex = displayResults.indexOf(result);
                      if (!isBookResult(result)) return null;
                      const { book } = result;

                      return (
                        <button
                          key={result.id}
                          onClick={() => result.onSelect()}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={cn(
                            'relative mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-75',
                            globalIndex === selectedIndex
                              ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                              : 'text-foreground hover:bg-muted/50',
                          )}
                        >
                          <div className="flex h-5 w-5 items-center justify-center flex-shrink-0 text-muted-foreground">
                            {result.icon}
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <div className="font-medium truncate">
                              {highlightText(book.title, debouncedQuery)}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                              {book.authors.join(', ')} • {book.genre}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Actions Section */}
                {groupedResults.actions.length > 0 && (
                  <div>
                    <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Actions
                    </div>
                    {groupedResults.actions.map((result) => {
                      const globalIndex = displayResults.indexOf(result);
                      return (
                        <button
                          key={result.id}
                          onClick={() => result.onSelect()}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={cn(
                            'relative mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-75',
                            globalIndex === selectedIndex
                              ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                              : 'text-foreground hover:bg-muted/50',
                          )}
                        >
                          <div className="flex h-5 w-5 items-center justify-center flex-shrink-0 text-muted-foreground">
                            {result.icon}
                          </div>
                          <div className="flex-1 text-left">
                            <div className="font-medium">{result.label}</div>
                            {result.description && (
                              <div className="text-xs text-muted-foreground">{result.description}</div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <Search className="mb-3 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm font-medium text-muted-foreground">No results found</p>
                <p className="text-xs text-muted-foreground/70">
                  Try searching for a book, author, or genre
                </p>
              </div>
            )}
          </ScrollArea>

          {/* Footer with keyboard hints */}
          <div className="border-t border-border/40 bg-muted/30 px-4 py-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex gap-3">
                <div className="flex items-center gap-1">
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">↑↓</kbd>
                  <span>Navigate</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">↵</kbd>
                  <span>Select</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">Esc</kbd>
                  <span>Close</span>
                </div>
              </div>
              <div className="text-xs">
                <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono">Cmd+K</kbd>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
