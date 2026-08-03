import { useEffect, useState } from 'react';
import { BookMarked } from 'lucide-react';
import { SearchInput } from '@/components/shared/search-input';
import { BookCollection } from '@/components/books/book-collection';
import { BookListToolbar } from '@/components/books/book-list-toolbar';
import { Pagination } from '@/components/shared/pagination';
import { ErrorState } from '@/components/shared/error-state';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useReadingList } from '@/hooks/use-user';
import { useUrlState, useUrlPatch } from '@/hooks/use-url-state';
import { useBookListUrlFilters, BOOK_FILTER_URL_DEFAULTS } from '@/hooks/use-book-list-url';
import { useDebounce } from '@/hooks/use-debounce';
import { useUIStore } from '@/store/ui-store';
import { facetsToToolbarOptions } from '@/lib/book-filters';
import { READING_STATUS_LABELS, type BookSortOption, type ReadingStatus } from '@/types';

type StatusFilter = 'all' | ReadingStatus;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All Books' },
  { value: 'want_to_read', label: READING_STATUS_LABELS.want_to_read },
  { value: 'reading_now', label: READING_STATUS_LABELS.reading_now },
  { value: 'finished', label: READING_STATUS_LABELS.finished },
];

export function ReadingListPage() {
  const [urlQuery] = useUrlState<string>('q', '');
  const [inputValue, setInputValue] = useState(urlQuery);
  const [status] = useUrlState<StatusFilter>('status', 'all');
  const patchUrl = useUrlPatch();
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
  } = useBookListUrlFilters();
  const { bookViewMode, setBookViewMode } = useUIStore();

  const debouncedQuery = useDebounce(inputValue, 400);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedQuery === urlQuery) return;
    patchUrl(
      { q: debouncedQuery, page: BOOK_FILTER_URL_DEFAULTS.page },
      { ...BOOK_FILTER_URL_DEFAULTS, q: '', status: 'all' },
    );
  }, [debouncedQuery, urlQuery, patchUrl]);

  const { data, isLoading, isError, error, refetch, isFetching } = useReadingList({
    q: debouncedQuery,
    page: currentPage,
    pageSize: 12,
    status: status === 'all' ? undefined : status,
    ...listFilters,
  });

  const books = data?.data ?? [];
  const facetOptions = facetsToToolbarOptions(data?.facets);
  const totalPages = data?.totalPages || 1;

  const handleStatusChange = (newStatus: StatusFilter) => {
    patchUrl(
      { status: newStatus, page: 1 },
      { ...BOOK_FILTER_URL_DEFAULTS, status: 'all' },
    );
  };

  const handlePageChange = (page: number) => {
    patchUrl({ page }, { ...BOOK_FILTER_URL_DEFAULTS, status: 'all' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl">
        <ErrorState
          error={error instanceof Error ? error.message : 'Failed to load reading list'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 border-b border-border pb-8">
        <div className="mb-2 flex items-center gap-3">
          <BookMarked className="h-7 w-7 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Reading List</h2>
        </div>
        <p className="text-muted-foreground">Track books you want to read, are reading, or finished</p>
      </div>

      <Tabs value={status} onValueChange={(v) => handleStatusChange(v as StatusFilter)} className="mb-6">
        <TabsList className="flex h-auto flex-wrap gap-1">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="text-sm">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mb-6">
        <SearchInput
          value={inputValue}
          onChange={setInputValue}
          placeholder="Search your reading list..."
          isLoading={isFetching && debouncedQuery.length > 0}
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

      <BookCollection
        books={books}
        viewMode={bookViewMode}
        isLoading={isLoading}
        isEmpty={!isLoading && books.length === 0}
        emptyMessage="No books in this reading list category."
      />

      {!isLoading && books.length > 0 && totalPages > 1 && (
        <div className="mt-8 flex justify-center border-t border-border py-8">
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
