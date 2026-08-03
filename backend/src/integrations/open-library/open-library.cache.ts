import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LRUCache } from 'lru-cache';
import { CACHE_MAX_ENTRIES } from '../../common/constants';

@Injectable()
export class OpenLibraryCache {
  private readonly cache: LRUCache<string, object | string>;

  constructor(configService: ConfigService) {
    const ttlSeconds = configService.getOrThrow<number>('cacheTtlSeconds');

    this.cache = new LRUCache<string, object | string>({
      max: CACHE_MAX_ENTRIES,
      ttl: ttlSeconds * 1000,
    });
  }

  get<T>(key: string): T | undefined {
    return this.cache.get(key) as T | undefined;
  }

  set(key: string, value: object | string): void {
    this.cache.set(key, value);
  }

  buildSearchKey(q: string, page: number, limit: number): string {
    return `search:${q}:${page}:${limit}`;
  }

  buildWorkKey(olid: string): string {
    return `work:${olid}`;
  }

  buildAuthorKey(authorKey: string): string {
    return `author:${authorKey}`;
  }
}
