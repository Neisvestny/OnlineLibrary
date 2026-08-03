import { LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ALL_GENRES_VALUE, SORT_OPTIONS } from '@/lib/book-filters';
import type { BookSortOption } from '@/types';
import type { BookViewMode } from '@/store/ui-store';

interface BookListToolbarProps {
  genre: string;
  yearFrom: number;
  yearTo: number;
  sort: BookSortOption;
  viewMode: BookViewMode;
  hasActiveFilters: boolean;
  genres?: string[];
  minYear?: number;
  maxYear?: number;
  onGenreChange: (genre: string) => void;
  onYearFromChange: (year: number) => void;
  onYearToChange: (year: number) => void;
  onSortChange: (sort: BookSortOption) => void;
  onViewModeChange: (mode: BookViewMode) => void;
  onClearFilters: () => void;
}

export function BookListToolbar({
  genre,
  yearFrom,
  yearTo,
  sort,
  viewMode,
  hasActiveFilters,
  genres = [],
  minYear = 1800,
  maxYear = new Date().getFullYear(),
  onGenreChange,
  onYearFromChange,
  onYearToChange,
  onSortChange,
  onViewModeChange,
  onClearFilters,
}: BookListToolbarProps) {
  const yearOptions: number[] = [];
  for (let y = maxYear; y >= minYear; y -= 1) {
    yearOptions.push(y);
  }

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-1 flex-wrap items-end gap-3">
        <div className="w-full min-w-[140px] sm:w-[180px]">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Genre</label>
          <Select value={genre} onValueChange={onGenreChange}>
            <SelectTrigger>
              <SelectValue placeholder="All genres" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_GENRES_VALUE}>All genres</SelectItem>
              {genres.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full min-w-[120px] sm:w-[130px]">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">From year</label>
          <Select
            value={yearFrom > 0 ? String(yearFrom) : '0'}
            onValueChange={(v) => onYearFromChange(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any</SelectItem>
              {yearOptions.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full min-w-[120px] sm:w-[130px]">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">To year</label>
          <Select
            value={yearTo > 0 ? String(yearTo) : '0'}
            onValueChange={(v) => onYearToChange(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any</SelectItem>
              {yearOptions.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full min-w-[140px] sm:w-[160px]">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Sort</label>
          <Select value={sort} onValueChange={(v) => onSortChange(v as BookSortOption)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="mb-0.5">
            Clear filters
          </Button>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 rounded-md border border-border p-1">
        <Button
          type="button"
          variant={viewMode === 'grid' ? 'default' : 'ghost'}
          size="icon"
          className="h-9 w-9"
          aria-label="Grid view"
          aria-pressed={viewMode === 'grid'}
          onClick={() => onViewModeChange('grid')}
        >
          <LayoutGrid className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant={viewMode === 'list' ? 'default' : 'ghost'}
          size="icon"
          className="h-9 w-9"
          aria-label="List view"
          aria-pressed={viewMode === 'list'}
          onClick={() => onViewModeChange('list')}
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
