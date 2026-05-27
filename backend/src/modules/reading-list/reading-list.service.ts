import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaginatedResult,
  toPaginatedResult,
} from '../../common/dto/pagination.dto';
import {
  ReadingListItem,
  ReadingStatus,
} from '../../database/entities/reading-list-item.entity';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';

@Injectable()
export class ReadingListService {
  constructor(
    @InjectRepository(ReadingListItem)
    private readonly readingListRepository: Repository<ReadingListItem>,
    private readonly openLibraryService: OpenLibraryService,
  ) {}

  async getStatus(userId: string, olid: string): Promise<ReadingStatus | null> {
    const normalized = this.normalizeOlid(olid);
    const item = await this.readingListRepository.findOne({
      where: { userId, olid: normalized },
    });
    return item?.status ?? null;
  }

  async setStatus(
    userId: string,
    olid: string,
    status: ReadingStatus | null,
  ): Promise<ReadingStatus | null> {
    const normalized = this.normalizeOlid(olid);
    const existing = await this.readingListRepository.findOne({
      where: { userId, olid: normalized },
    });

    if (status === null) {
      if (existing) {
        await this.readingListRepository.remove(existing);
      }
      return null;
    }

    if (existing) {
      existing.status = status;
      await this.readingListRepository.save(existing);
      return status;
    }

    await this.readingListRepository.save(
      this.readingListRepository.create({
        userId,
        olid: normalized,
        status,
      }),
    );
    return status;
  }

  async remove(userId: string, olid: string): Promise<void> {
    await this.setStatus(userId, olid, null);
  }

  async getUserOlids(
    userId: string,
    status?: ReadingStatus,
  ): Promise<Array<{ olid: string; status: ReadingStatus }>> {
    const items = await this.readingListRepository.find({
      where: status ? { userId, status } : { userId },
      order: { updatedAt: 'DESC' },
    });

    return items.map((item) => ({ olid: item.olid, status: item.status }));
  }

  async getUserReadingList(
    userId: string,
    status?: ReadingStatus,
    q?: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<BookSummaryDto & { readingStatus: ReadingStatus }>> {
    const entries = await this.getUserOlids(userId, status);
    const books: Array<BookSummaryDto & { readingStatus: ReadingStatus }> = [];

    for (const entry of entries) {
      const book = await this.openLibraryService.getWork(entry.olid);
      if (!book) {
        continue;
      }

      if (q && !this.matchesQuery(book, q)) {
        continue;
      }

      books.push({ ...book, readingStatus: entry.status });
    }

    const start = (page - 1) * pageSize;
    const data = books.slice(start, start + pageSize);
    return toPaginatedResult(data, books.length, page, pageSize);
  }

  private matchesQuery(book: BookSummaryDto, q: string): boolean {
    const needle = q.trim().toLowerCase();
    if (!needle) {
      return true;
    }

    return (
      book.title.toLowerCase().includes(needle) ||
      book.authors.some((author) => author.toLowerCase().includes(needle))
    );
  }

  private normalizeOlid(olid: string): string {
    const normalized = this.openLibraryService.extractOlid(olid);
    if (!normalized) {
      throw new NotFoundException(`Invalid book id: ${olid}`);
    }
    return normalized;
  }
}
