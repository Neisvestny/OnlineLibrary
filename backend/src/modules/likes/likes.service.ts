import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { normalizeOlid } from '../../common/books/book-id';
import { LikesRepository } from '../../database/repositories/likes.repository';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';

@Injectable()
export class LikesService {
  constructor(
    private readonly likesRepository: LikesRepository,
    private readonly openLibraryService: OpenLibraryService,
    @InjectPinoLogger(LikesService.name)
    private readonly logger: PinoLogger,
  ) {}

  async likeBook(userId: string, olid: string): Promise<void> {
    const normalized = normalizeOlid(olid);
    const existing = await this.likesRepository.findByUserAndOlid(
      userId,
      normalized,
    );

    if (existing) {
      throw new ConflictException('Book already liked');
    }

    await this.likesRepository.save(
      this.likesRepository.create({ userId, olid: normalized }),
    );
  }

  async unlikeBook(userId: string, olid: string): Promise<void> {
    const normalized = normalizeOlid(olid);
    const existing = await this.likesRepository.findByUserAndOlid(
      userId,
      normalized,
    );

    if (!existing) {
      throw new NotFoundException('Like not found');
    }

    await this.likesRepository.remove(existing);
  }

  async getCount(olid: string): Promise<number> {
    const normalized = normalizeOlid(olid);
    return this.likesRepository.countByOlid(normalized);
  }

  async isLiked(userId: string, olid: string): Promise<boolean> {
    const normalized = normalizeOlid(olid);
    const count = await this.likesRepository.countByUserAndOlid(
      userId,
      normalized,
    );
    return count > 0;
  }

  async getUserOlids(userId: string): Promise<string[]> {
    const likes = await this.likesRepository.findOlidsByUser(userId);
    return likes.map((like) => like.olid);
  }

  async enrichUserLikedBooks(
    userId: string,
  ): Promise<Array<BookSummaryDto & { likesCount: number }>> {
    const olids = await this.getUserOlids(userId);
    return this.enrichBooks(olids);
  }

  private async enrichBooks(
    olids: string[],
  ): Promise<Array<BookSummaryDto & { likesCount: number }>> {
    const books: Array<BookSummaryDto & { likesCount: number }> = [];

    for (const olid of olids) {
      try {
        const book = await this.openLibraryService.getWork(olid);
        const likesCount = await this.getCount(book.id);
        books.push({ ...book, likesCount });
      } catch (error: unknown) {
        if (error instanceof NotFoundException) {
          this.logger.warn(`Skipping missing Open Library work: ${olid}`);
          continue;
        }
        throw error;
      }
    }

    return books;
  }
}
