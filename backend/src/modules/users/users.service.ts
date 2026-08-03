import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import {
  BookListFilterInput,
  PaginatedBooksResult,
  paginateBooks,
} from '../../common/books/book-list-pipeline';
import { BCRYPT_COST_FACTOR } from '../../common/constants';
import { PaginatedResult } from '../../common/dto/pagination.dto';
import { ReadingStatus } from '../../database/entities/reading-list-item.entity';
import { User } from '../../database/entities/user.entity';
import { UsersRepository } from '../../database/repositories/users.repository';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';
import { CommentsService, CommentDto } from '../comments/comments.service';
import { LikesService } from '../likes/likes.service';
import { ReadingListService } from '../reading-list/reading-list.service';

export interface UserProfileDto {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  avatarUrl: string | null;
}

export interface CollectionBookDto extends BookSummaryDto {
  likesCount: number;
  isLikedByUser: boolean;
  readingStatus: ReadingStatus | null;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly likesService: LikesService,
    private readonly readingListService: ReadingListService,
    private readonly openLibraryService: OpenLibraryService,
    private readonly commentsService: CommentsService,
    @InjectPinoLogger(UsersService.name)
    private readonly logger: PinoLogger,
  ) {}

  async getProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.findUserOrFail(userId);
    return this.toProfileDto(user);
  }

  async updateUsername(userId: string, username: string): Promise<UserProfileDto> {
    const trimmed = username.trim();
    const user = await this.findUserOrFail(userId);

    const existing = await this.usersRepository.findByUsername(trimmed);

    if (existing && existing.id !== userId) {
      throw new ConflictException('Username already taken');
    }

    user.username = trimmed;
    await this.usersRepository.save(user);
    return this.toProfileDto(user);
  }

  async updateAvatar(
    userId: string,
    avatarUrl: string | null | undefined,
  ): Promise<UserProfileDto> {
    const user = await this.findUserOrFail(userId);
    user.avatarUrl = avatarUrl ?? null;
    await this.usersRepository.save(user);
    return this.toProfileDto(user);
  }

  async updatePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.findUserOrFail(userId);
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!valid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST_FACTOR);
    await this.usersRepository.save(user);
  }

  async getMyComments(
    userId: string,
    page = 1,
    pageSize = 10,
  ): Promise<PaginatedResult<CommentDto>> {
    return this.commentsService.getByUser(userId, page, pageSize);
  }

  async getLikedBooks(
    userId: string,
    filters: BookListFilterInput = {},
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedBooksResult<CollectionBookDto>> {
    const liked = await this.likesService.enrichUserLikedBooks(userId);

    const enriched = await Promise.all(
      liked.map(async (book) =>
        this.enrichCollectionBook(userId, book, undefined, book.likesCount),
      ),
    );

    return paginateBooks(enriched, filters, page, pageSize);
  }

  async getReadingList(
    userId: string,
    status: ReadingStatus | undefined,
    filters: BookListFilterInput,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedBooksResult<CollectionBookDto>> {
    const list = await this.readingListService.enrichUserReadingList(
      userId,
      status,
    );

    const enriched = await Promise.all(
      list.map(async (book) =>
        this.enrichCollectionBook(userId, book, book.readingStatus),
      ),
    );

    return paginateBooks(enriched, filters, page, pageSize);
  }

  async getCollections(
    userId: string,
    collection: 'liked' | 'reading_list' | 'both',
    filters: BookListFilterInput,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedBooksResult<CollectionBookDto>> {
    const olidSet = new Map<string, ReadingStatus | null>();

    if (collection === 'liked' || collection === 'both') {
      for (const olid of await this.likesService.getUserOlids(userId)) {
        olidSet.set(olid, olidSet.get(olid) ?? null);
      }
    }

    if (collection === 'reading_list' || collection === 'both') {
      for (const entry of await this.readingListService.getUserOlids(userId)) {
        olidSet.set(entry.olid, entry.status);
      }
    }

    const books: CollectionBookDto[] = [];

    for (const [olid, readingStatus] of olidSet) {
      try {
        const book = await this.openLibraryService.getWork(olid);
        books.push(await this.enrichCollectionBook(userId, book, readingStatus));
      } catch (error: unknown) {
        if (error instanceof NotFoundException) {
          this.logger.warn(`Skipping missing Open Library work: ${olid}`);
          continue;
        }
        throw error;
      }
    }

    return paginateBooks(books, filters, page, pageSize);
  }

  private async enrichCollectionBook(
    userId: string,
    book: BookSummaryDto,
    readingStatus?: ReadingStatus | null,
    knownLikesCount?: number,
  ): Promise<CollectionBookDto> {
    const [likesCount, isLikedByUser, status] = await Promise.all([
      knownLikesCount !== undefined
        ? Promise.resolve(knownLikesCount)
        : this.likesService.getCount(book.id),
      this.likesService.isLiked(userId, book.id),
      readingStatus != null
        ? Promise.resolve(readingStatus)
        : this.readingListService.getStatus(userId, book.id),
    ]);

    return {
      ...book,
      likesCount,
      isLikedByUser,
      readingStatus: status,
    };
  }

  private async findUserOrFail(userId: string): Promise<User> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private toProfileDto(user: User): UserProfileDto {
    return {
      id: user.id,
      username: user.username,
      email: user.email ?? `${user.username}@library.local`,
      createdAt: user.createdAt.toISOString(),
      avatarUrl: user.avatarUrl ?? null,
    };
  }
}
