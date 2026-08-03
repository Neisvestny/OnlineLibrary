import { Injectable } from '@nestjs/common';
import {
  BookListFilterInput,
  PaginatedBooksResult,
  sortBooks,
  toPaginatedBooksResult,
} from '../../common/books/book-list-pipeline';
import { ReadingStatus } from '../../database/entities/reading-list-item.entity';
import {
  BookDetailDto,
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';
import { CommentsService } from '../comments/comments.service';
import { LikesService } from '../likes/likes.service';
import { ReadingListService } from '../reading-list/reading-list.service';

@Injectable()
export class BooksService {
  constructor(
    private readonly openLibraryService: OpenLibraryService,
    private readonly likesService: LikesService,
    private readonly readingListService: ReadingListService,
    private readonly commentsService: CommentsService,
  ) {}

  async search(
    filters: BookListFilterInput,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedBooksResult<BookSummaryDto & { likesCount: number }>> {
    const { items, total, facets } = await this.openLibraryService.search({
      ...filters,
      page,
      limit: pageSize,
    });

    let withLikes = await Promise.all(
      items.map(async (book) => ({
        ...book,
        likesCount: await this.likesService.getCount(book.id),
      })),
    );

    if (filters.sort === 'likes_desc') {
      withLikes = sortBooks(withLikes, 'likes_desc');
    }

    return toPaginatedBooksResult(withLikes, total, page, pageSize, facets);
  }

  async getByOlid(
    olid: string,
    userId?: string,
  ): Promise<BookDetailDto> {
    const book = await this.openLibraryService.getWork(olid);

    const [likesCount, isLikedByUser, readingStatus] = await Promise.all([
      this.likesService.getCount(book.id),
      userId ? this.likesService.isLiked(userId, book.id) : Promise.resolve(false),
      userId
        ? this.readingListService.getStatus(userId, book.id)
        : Promise.resolve(null),
    ]);

    return {
      ...book,
      likesCount,
      isLikedByUser,
      readingStatus,
    };
  }

  async likeBook(userId: string, olid: string): Promise<BookDetailDto> {
    await this.likesService.likeBook(userId, olid);
    return this.getByOlid(olid, userId);
  }

  async unlikeBook(userId: string, olid: string): Promise<BookDetailDto> {
    await this.likesService.unlikeBook(userId, olid);
    return this.getByOlid(olid, userId);
  }

  async setReadingStatus(
    userId: string,
    olid: string,
    status: ReadingStatus | null,
  ): Promise<BookDetailDto> {
    await this.readingListService.setStatus(userId, olid, status);
    return this.getByOlid(olid, userId);
  }

  getComments(
    olid: string,
    page = 1,
    pageSize = 5,
  ) {
    return this.commentsService.getByBook(olid, page, pageSize);
  }

  createComment(userId: string, olid: string, content: string) {
    return this.commentsService.create(userId, olid, content);
  }
}
