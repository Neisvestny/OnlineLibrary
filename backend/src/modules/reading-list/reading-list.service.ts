import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { normalizeOlid } from '../../common/books/book-id';
import { ReadingStatus } from '../../database/entities/reading-list-item.entity';
import { ReadingListRepository } from '../../database/repositories/reading-list.repository';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';

@Injectable()
export class ReadingListService {
  constructor(
    private readonly readingListRepository: ReadingListRepository,
    private readonly openLibraryService: OpenLibraryService,
    @InjectPinoLogger(ReadingListService.name)
    private readonly logger: PinoLogger,
  ) {}

  async getStatus(userId: string, olid: string): Promise<ReadingStatus | null> {
    const normalized = normalizeOlid(olid);
    const item = await this.readingListRepository.findByUserAndOlid(
      userId,
      normalized,
    );
    return item?.status ?? null;
  }

  async setStatus(
    userId: string,
    olid: string,
    status: ReadingStatus | null,
  ): Promise<ReadingStatus | null> {
    const normalized = normalizeOlid(olid);
    const existing = await this.readingListRepository.findByUserAndOlid(
      userId,
      normalized,
    );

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
    const items = await this.readingListRepository.findByUser(userId, status);
    return items.map((item) => ({ olid: item.olid, status: item.status }));
  }

  async enrichUserReadingList(
    userId: string,
    status?: ReadingStatus,
  ): Promise<Array<BookSummaryDto & { readingStatus: ReadingStatus }>> {
    const entries = await this.getUserOlids(userId, status);
    const books: Array<BookSummaryDto & { readingStatus: ReadingStatus }> = [];

    for (const entry of entries) {
      try {
        const book = await this.openLibraryService.getWork(entry.olid);
        books.push({ ...book, readingStatus: entry.status });
      } catch (error: unknown) {
        if (error instanceof NotFoundException) {
          this.logger.warn(
            `Skipping missing Open Library work: ${entry.olid}`,
          );
          continue;
        }
        throw error;
      }
    }

    return books;
  }
}
