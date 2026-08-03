import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { SearchInput } from '@/components/shared/search-input';
import { BookCollection } from '@/components/books/book-collection';
import { BookListToolbar } from '@/components/books/book-list-toolbar';
import { Pagination } from '@/components/shared/pagination';
import { useSearchBooks } from '@/hooks/use-books';
import { useUrlState } from '@/hooks/use-url-state';
import { useBookListUrlFilters, BOOK_FILTER_URL_DEFAULTS } from '@/hooks/use-book-list-url';
import { useDebounce } from '@/hooks/use-debounce';
import { useUIStore } from '@/store/ui-store';
import { facetsToToolbarOptions } from '@/lib/book-filters';
import type { BookSortOption } from '@/types';

export function HomePage() {
  const [urlQuery] = useUrlState<string>('q', '');
  const [inputValue, setInputValue] = useState(urlQuery);
  const {
    genre,
    yearFrom,
    yearTo,
    sort,
    currentPage,
    listFilters,
    hasActiveFilters,
    patchFilters,
    clearFilters,
    patchUrl,
  } = useBookListUrlFilters();
  const { bookViewMode, setBookViewMode } = useUIStore();

  const debouncedQuery = useDebounce(inputValue, 400);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedQuery === urlQuery) {
      return;
    }
    patchUrl(
      { q: debouncedQuery, page: BOOK_FILTER_URL_DEFAULTS.page },
      { ...BOOK_FILTER_URL_DEFAULTS, q: '' },
    );
  }, [debouncedQuery, urlQuery, patchUrl]);

  const { data, isLoading, error, isFetching, refetch } = useSearchBooks({
    q: debouncedQuery,
    page: currentPage,
    pageSize: debouncedQuery ? 12 : 24,
    ...listFilters,
  });

  const books = data?.data ?? [];
  const facetOptions = facetsToToolbarOptions(data?.facets);
  const totalPages = data?.totalPages || 1;

  const handlePageChange = (page: number) => {
    patchUrl({ page }, BOOK_FILTER_URL_DEFAULTS);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    void refetch();
  };

  const emptyMessage =
    debouncedQuery || hasActiveFilters
      ? `No books found${debouncedQuery ? ` matching "${debouncedQuery}"` : ''}. Try adjusting filters.`
      : 'No books found';

  const sectionTitle = debouncedQuery
    ? `Results for "${debouncedQuery}"`
    : 'Popular books';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="-mx-4 mb-8 border-b border-border bg-gradient-to-r from-primary/10 via-primary/5 to-background px-4 py-8 sm:-mx-6 sm:px-6 sm:py-10 lg:-mx-8 lg:px-8">
        <div className="mb-3 flex items-center gap-3">
          <BookOpen className="h-7 w-7 text-primary" />
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Discover Your Next Read</h2>
        </div>
        <p className="max-w-2xl text-muted-foreground">
          Explore thousands of books from various genres. Search by title, author, or browse our
          collection.
        </p>
      </div>

      <div className="mb-8">
        <SearchInput
          value={inputValue}
          onChange={setInputValue}
          placeholder="Search books by title or author..."
          isLoading={isFetching && debouncedQuery.length > 0}
          className="h-12 w-full text-base"
        />
      </div>

      <BookListToolbar
        genre={genre}
        yearFrom={yearFrom}
        yearTo={yearTo}
        sort={sort}
        viewMode={bookViewMode}
        hasActiveFilters={hasActiveFilters}
        genres={facetOptions.genres}
        minYear={facetOptions.minYear}
        maxYear={facetOptions.maxYear}
        onGenreChange={(g) => patchFilters({ genre: g })}
        onYearFromChange={(y) => patchFilters({ yearFrom: y })}
        onYearToChange={(y) => patchFilters({ yearTo: y })}
        onSortChange={(s) => patchFilters({ sort: s as BookSortOption })}
        onViewModeChange={setBookViewMode}
        onClearFilters={clearFilters}
      />

      {!error && (
        <h3 className="mb-4 text-lg font-semibold text-foreground">{sectionTitle}</h3>
      )}

      <div className="mb-8">
        {error ? (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-center">
            <p className="mb-4 text-sm text-destructive">Failed to load books. Please try again.</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center justify-center rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
            >
              Try Again
            </button>
          </div>
        ) : (
          <BookCollection
            books={books}
            viewMode={bookViewMode}
            isLoading={isLoading}
            isEmpty={!isLoading && books.length === 0}
            emptyMessage={emptyMessage}
            onRetry={handleRetry}
          />
        )}
      </div>

      {!error && !isLoading && books.length > 0 && totalPages > 1 && (
        <div className="flex justify-center border-t border-border py-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            isLoading={isFetching}
          />
        </div>
      )}
    </div>
  );
}
