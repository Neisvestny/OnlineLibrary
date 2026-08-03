import {
  HttpStatus,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { isAxiosError } from 'axios';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { extractOlid, normalizeOlid } from '../../common/books/book-id';
import {
  BookListFilterInput,
  buildFacets,
} from '../../common/books/book-list-pipeline';
import { BookSortOption } from '../../common/books/book-sort';
import {
  OPEN_LIBRARY_MIN_INTERVAL_MS,
  OPEN_LIBRARY_TIMEOUT_MS,
} from '../../common/constants';
import { BookSummaryDto } from './open-library.dto';
import { OpenLibraryCache } from './open-library.cache';
import {
  OlAuthorResponse,
  OlSearchDoc,
  OlSearchResponse,
  OlWorkResponse,
} from './open-library.types';

export { BookSummaryDto, BookDetailDto } from './open-library.dto';

const DEFAULT_CATALOG_QUERY = 'subject:fiction';

export interface OpenLibrarySearchParams extends BookListFilterInput {
  page?: number;
  limit?: number;
}

export interface OpenLibrarySearchResult {
  items: BookSummaryDto[];
  total: number;
  facets: ReturnType<typeof buildFacets>;
}

class ThrottledQueue {
  private chain: Promise<unknown> = Promise.resolve();

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.chain.then(async () => {
      const result = await fn();
      await delay(OPEN_LIBRARY_MIN_INTERVAL_MS);
      return result;
    });
    this.chain = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function escapeOlQueryTerm(value: string): string {
  return value.replace(/"/g, '\\"');
}

function composeSearchQuery(params: OpenLibrarySearchParams): string {
  const parts: string[] = [];
  const trimmed = params.q?.trim() ?? '';

  if (trimmed) {
    parts.push(trimmed);
  } else if (!params.genre) {
    parts.push(DEFAULT_CATALOG_QUERY);
  }

  if (params.genre && params.genre !== 'all') {
    parts.push(`subject:"${escapeOlQueryTerm(params.genre)}"`);
  }

  const yearFrom =
    params.yearFrom && params.yearFrom > 0 ? params.yearFrom : null;
  const yearTo = params.yearTo && params.yearTo > 0 ? params.yearTo : null;

  if (yearFrom !== null && yearTo !== null) {
    parts.push(`first_publish_year:[${yearFrom} TO ${yearTo}]`);
  } else if (yearFrom !== null) {
    parts.push(`first_publish_year:[${yearFrom} TO *]`);
  } else if (yearTo !== null) {
    parts.push(`first_publish_year:[* TO ${yearTo}]`);
  }

  return parts.join(' ');
}

function mapOpenLibrarySort(sort?: BookSortOption): string | undefined {
  switch (sort) {
    case 'year_asc':
      return 'old';
    case 'year_desc':
      return 'new';
    default:
      return undefined;
  }
}

@Injectable()
export class OpenLibraryService {
  private readonly baseUrl: string;
  private readonly queue = new ThrottledQueue();

  constructor(
    private readonly configService: ConfigService,
    private readonly cache: OpenLibraryCache,
    @InjectPinoLogger(OpenLibraryService.name)
    private readonly logger: PinoLogger,
  ) {
    this.baseUrl = this.configService.get<string>('openLibrary.baseUrl')!;
  }

  async search(
    params: OpenLibrarySearchParams,
  ): Promise<OpenLibrarySearchResult> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const effectiveQuery = composeSearchQuery(params);
    const olSort = mapOpenLibrarySort(params.sort);

    const cacheKey = this.cache.buildSearchKey(
      `${effectiveQuery}|sort:${params.sort ?? 'year_desc'}`,
      page,
      limit,
    );
    const cached = this.cache.get<OpenLibrarySearchResult>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const requestParams: Record<string, string | number> = {
        q: effectiveQuery,
        page,
        limit,
      };
      if (olSort) {
        requestParams.sort = olSort;
      }

      const response = await this.throttledGet<OlSearchResponse>(
        `${this.baseUrl}/search.json`,
        requestParams,
      );

      let items = response.docs
        .map((doc) => this.mapSearchDoc(doc))
        .filter((book): book is BookSummaryDto => book !== null);

      if (params.sort === 'title_asc') {
        items = [...items].sort((a, b) => a.title.localeCompare(b.title));
      }

      const facets = buildFacets(items);
      const result: OpenLibrarySearchResult = {
        items,
        total: response.numFound,
        facets,
      };
      this.cache.set(cacheKey, result);
      return result;
    } catch (error: unknown) {
      if (
        error instanceof NotFoundException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }
      this.logger.error({ err: error }, 'Open Library search request failed');
      throw new ServiceUnavailableException(
        'Book search is temporarily unavailable',
      );
    }
  }

  async getWork(olid: string): Promise<BookSummaryDto> {
    const normalized = normalizeOlid(olid);
    const cacheKey = this.cache.buildWorkKey(normalized);
    const cached = this.cache.get<BookSummaryDto>(cacheKey);
    if (cached) {
      return cached;
    }

    const work = await this.throttledGet<OlWorkResponse>(
      `${this.baseUrl}/works/${normalized}.json`,
    );

    const authors = await this.resolveAuthorNames(work.authors ?? []);
    const book = this.mapWork(normalized, work, authors);
    this.cache.set(cacheKey, book);
    return book;
  }

  extractOlid(keyOrOlid: string): string | null {
    return extractOlid(keyOrOlid);
  }

  private mapSearchDoc(doc: OlSearchDoc): BookSummaryDto | null {
    const olid = doc.key ? extractOlid(doc.key) : null;
    if (!olid) {
      return null;
    }

    return {
      id: olid,
      title: doc.title ?? 'Untitled',
      authors: doc.author_name ?? [],
      description: '',
      coverUrl: this.buildCoverUrl(doc.cover_i),
      publishedYear: doc.first_publish_year ?? 0,
      isbn: doc.isbn?.[0] ?? '',
      pages: doc.number_of_pages_median ?? 0,
      genre: doc.subject?.[0] ?? '',
    };
  }

  private mapWork(
    olid: string,
    work: OlWorkResponse,
    authors: string[],
  ): BookSummaryDto {
    const description = this.extractDescription(work.description);
    const coverId = work.covers?.[0];
    const publishedYear = this.extractYear(
      work.first_publish_date ?? work.created?.value,
    );

    return {
      id: olid,
      title: work.title ?? 'Untitled',
      authors,
      description,
      coverUrl: this.buildCoverUrl(coverId),
      publishedYear,
      isbn: '',
      pages: 0,
      genre: work.subjects?.[0] ?? '',
    };
  }

  private async resolveAuthorNames(
    authorRefs: Array<{ author?: { key?: string } }>,
  ): Promise<string[]> {
    const names: string[] = [];

    for (const ref of authorRefs) {
      const key = ref.author?.key;
      if (!key) {
        continue;
      }

      const cacheKey = this.cache.buildAuthorKey(key);
      const cached = this.cache.get<string>(cacheKey);
      if (cached) {
        names.push(cached);
        continue;
      }

      const author = await this.throttledGet<OlAuthorResponse>(
        `${this.baseUrl}${key}.json`,
      );

      const name = author.name ?? key.split('/').pop() ?? 'Unknown';
      this.cache.set(cacheKey, name);
      names.push(name);
    }

    return names;
  }

  private extractDescription(
    description: OlWorkResponse['description'],
  ): string {
    if (!description) {
      return '';
    }

    if (typeof description === 'string') {
      return description;
    }

    return description.value ?? '';
  }

  private extractYear(value?: string): number {
    if (!value) {
      return 0;
    }

    const match = value.match(/\d{4}/);
    return match ? parseInt(match[0], 10) : 0;
  }

  buildCoverUrl(coverId?: number): string {
    if (!coverId) {
      return '';
    }

    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  }

  private async throttledGet<T>(
    url: string,
    params?: Record<string, string | number>,
  ): Promise<T> {
    return this.queue.schedule(async () => {
      try {
        const { data } = await axios.get<T>(url, {
          params,
          timeout: OPEN_LIBRARY_TIMEOUT_MS,
        });
        return data;
      } catch (error: unknown) {
        if (
          isAxiosError(error) &&
          error.response?.status === HttpStatus.NOT_FOUND
        ) {
          throw new NotFoundException('Book not found');
        }

        this.logger.error({ err: error }, 'Open Library request failed');
        throw new ServiceUnavailableException(
          'Open Library is temporarily unavailable',
        );
      }
    });
  }
}
