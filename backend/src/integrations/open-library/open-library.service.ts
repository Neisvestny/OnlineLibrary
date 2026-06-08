import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { isAxiosError } from 'axios';
import { OpenLibraryCache } from './open-library.cache';
import {
  OlAuthorResponse,
  OlSearchDoc,
  OlSearchResponse,
  OlWorkResponse,
} from './open-library.types';

export interface BookSummaryDto {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string;
  publishedYear: number;
  isbn: string;
  pages: number;
  genre: string;
}

export interface BookDetailDto extends BookSummaryDto {
  likesCount: number;
  isLikedByUser: boolean;
  readingStatus: string | null;
}

const OPEN_LIBRARY_MIN_INTERVAL_MS = 1000;
const DEFAULT_CATALOG_QUERY = 'subject:fiction';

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

@Injectable()
export class OpenLibraryService {
  private readonly logger = new Logger(OpenLibraryService.name);
  private readonly baseUrl: string;
  private readonly queue = new ThrottledQueue();

  constructor(
    private readonly configService: ConfigService,
    private readonly cache: OpenLibraryCache,
  ) {
    this.baseUrl = this.configService.get<string>('openLibrary.baseUrl')!;
  }

  async search(
    q: string,
    page = 1,
    limit = 20,
  ): Promise<{ items: BookSummaryDto[]; total: number }> {
    const trimmed = q.trim();
    const effectiveQuery = trimmed || DEFAULT_CATALOG_QUERY;

    const cacheKey = trimmed
      ? this.cache.buildSearchKey(trimmed, page, limit)
      : this.cache.buildSearchKey(`__catalog__:${DEFAULT_CATALOG_QUERY}`, page, limit);
    const cached = this.cache.get<{ items: BookSummaryDto[]; total: number }>(
      cacheKey,
    );
    if (cached) {
      return cached;
    }

    try {
      const response = await this.throttledGet<OlSearchResponse>(
        `${this.baseUrl}/search.json`,
        { q: effectiveQuery, page, limit },
      );

      const items = response.docs
        .map((doc) => this.mapSearchDoc(doc))
        .filter((book): book is BookSummaryDto => book !== null);

      const result = { items, total: response.numFound };
      this.cache.set(cacheKey, result);
      return result;
    } catch (error: unknown) {
      this.logger.error(
        'Open Library search request failed',
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException(
        'Book search is temporarily unavailable',
      );
    }
  }

  async getWork(olid: string): Promise<BookSummaryDto> {
    const normalized = this.normalizeOlid(olid);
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
    if (!keyOrOlid) {
      return null;
    }

    if (keyOrOlid.startsWith('/works/')) {
      return keyOrOlid.replace('/works/', '');
    }

    if (/^OL\d+W$/i.test(keyOrOlid)) {
      return keyOrOlid.toUpperCase();
    }

    return null;
  }

  private normalizeOlid(olid: string): string {
    const extracted = this.extractOlid(olid);
    if (!extracted) {
      throw new BadRequestException(`Invalid Open Library work id: ${olid}`);
    }
    return extracted;
  }

  private mapSearchDoc(doc: OlSearchDoc): BookSummaryDto | null {
    const olid = doc.key ? this.extractOlid(doc.key) : null;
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
          timeout: 15000,
        });
        return data;
      } catch (error: unknown) {
        if (isAxiosError(error) && error.response?.status === 404) {
          throw new NotFoundException('Book not found');
        }

        this.logger.error(
          'Open Library request failed',
          error instanceof Error ? error.stack : String(error),
        );
        throw new ServiceUnavailableException(
          'Open Library is temporarily unavailable',
        );
      }
    });
  }
}
