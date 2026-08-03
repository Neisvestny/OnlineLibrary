import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { SearchInput } from '@/components/shared/search-input';
import { BookCollection } from '@/components/books/book-collection';
import { BookListToolbar } from '@/components/books/book-list-toolbar';
import { Pagination } from '@/components/shared/pagination';
import { ErrorState } from '@/components/shared/error-state';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUserCollections } from '@/hooks/use-user';
import { useUrlState, useUrlPatch } from '@/hooks/use-url-state';
import { useBookListUrlFilters, BOOK_FILTER_URL_DEFAULTS } from '@/hooks/use-book-list-url';
import { useDebounce } from '@/hooks/use-debounce';
import { useUIStore } from '@/store/ui-store';
import { facetsToToolbarOptions } from '@/lib/book-filters';
import type { BookSortOption, UserCollectionSearchParams } from '@/types';

type CollectionFilter = UserCollectionSearchParams['collection'];

const COLLECTION_TABS: { value: CollectionFilter; label: string }[] = [
  { value: 'both', label: 'All Collections' },
  { value: 'liked', label: 'Liked' },
  { value: 'reading_list', label: 'Reading List' },
];

export function BookSearchPage() {
  const [urlQuery] = useUrlState<string>('q', '');
  const [inputValue, setInputValue] = useState(urlQuery);
  const [collection] = useUrlState<CollectionFilter>('collection', 'both');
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
      { ...BOOK_FILTER_URL_DEFAULTS, q: '', collection: 'both' },
    );
  }, [debouncedQuery, urlQuery, patchUrl]);

  const { data, isLoading, isError, error, refetch, isFetching } = useUserCollections({
    collection,
    q: debouncedQuery,
    page: currentPage,
    pageSize: 12,
    ...listFilters,
  });

  const books = data?.data ?? [];
  const facetOptions = facetsToToolbarOptions(data?.facets);
  const totalPages = data?.totalPages || 1;

  const handleCollectionChange = (newCollection: CollectionFilter) => {
    patchUrl(
      { collection: newCollection, page: 1 },
      { ...BOOK_FILTER_URL_DEFAULTS, collection: 'both' },
    );
  };

  const handlePageChange = (page: number) => {
    patchUrl({ page }, { ...BOOK_FILTER_URL_DEFAULTS, collection: 'both' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl">
        <ErrorState
          error={error instanceof Error ? error.message : 'Failed to search collections'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 border-b border-border pb-8">
        <div className="mb-2 flex items-center gap-3">
          <Search className="h-7 w-7 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Book Search</h2>
        </div>
        <p className="text-muted-foreground">Search across your liked books and reading list</p>
      </div>

      <Tabs
        value={collection}
        onValueChange={(v) => handleCollectionChange(v as CollectionFilter)}
        className="mb-6"
      >
        <TabsList>
          {COLLECTION_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mb-6">
        <SearchInput
          value={inputValue}
          onChange={setInputValue}
          placeholder="Search your collections..."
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
        emptyMessage="No books found in your collections."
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
