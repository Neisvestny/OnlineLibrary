import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaginatedResult,
  toPaginatedResult,
} from '../../common/dto/pagination.dto';
import { Like } from '../../database/entities/like.entity';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(Like)
    private readonly likesRepository: Repository<Like>,
    private readonly openLibraryService: OpenLibraryService,
  ) {}

  async likeBook(userId: string, olid: string): Promise<void> {
    const normalized = this.normalizeOlid(olid);
    const existing = await this.likesRepository.findOne({
      where: { userId, olid: normalized },
    });

    if (existing) {
      throw new ConflictException('Book already liked');
    }

    await this.likesRepository.save(
      this.likesRepository.create({ userId, olid: normalized }),
    );
  }

  async unlikeBook(userId: string, olid: string): Promise<void> {
    const normalized = this.normalizeOlid(olid);
    const existing = await this.likesRepository.findOne({
      where: { userId, olid: normalized },
    });

    if (!existing) {
      throw new NotFoundException('Like not found');
    }

    await this.likesRepository.remove(existing);
  }

  async getCount(olid: string): Promise<number> {
    const normalized = this.normalizeOlid(olid);
    return this.likesRepository.count({ where: { olid: normalized } });
  }

  async isLiked(userId: string, olid: string): Promise<boolean> {
    const normalized = this.normalizeOlid(olid);
    const count = await this.likesRepository.count({
      where: { userId, olid: normalized },
    });
    return count > 0;
  }

  async getUserOlids(userId: string): Promise<string[]> {
    const likes = await this.likesRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return likes.map((like) => like.olid);
  }

  async getUserLikedBooks(
    userId: string,
    q?: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<BookSummaryDto>> {
    const olids = await this.getUserOlids(userId);
    const books = await this.enrichBooks(olids, q);
    const start = (page - 1) * pageSize;
    const data = books.slice(start, start + pageSize);
    return toPaginatedResult(data, books.length, page, pageSize);
  }

  async enrichOlids(
    olids: string[],
    q?: string,
  ): Promise<BookSummaryDto[]> {
    return this.enrichBooks(olids, q);
  }

  private async enrichBooks(
    olids: string[],
    q?: string,
  ): Promise<BookSummaryDto[]> {
    const books: BookSummaryDto[] = [];

    for (const olid of olids) {
      const book = await this.openLibraryService.getWork(olid);
      if (!book) {
        continue;
      }

      if (q && !this.matchesQuery(book, q)) {
        continue;
      }

      books.push(book);
    }

    return books;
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
