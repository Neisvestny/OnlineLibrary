import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import {
  PaginatedResult,
  toPaginatedResult,
} from '../../common/dto/pagination.dto';
import { User } from '../../database/entities/user.entity';
import { ReadingStatus } from '../../database/entities/reading-list-item.entity';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../../integrations/open-library/open-library.service';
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
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly likesService: LikesService,
    private readonly readingListService: ReadingListService,
    private readonly openLibraryService: OpenLibraryService,
  ) {}

  async getProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.findUserOrFail(userId);
    return this.toProfileDto(user);
  }

  async updateUsername(userId: string, username: string): Promise<UserProfileDto> {
    const trimmed = username.trim();
    const user = await this.findUserOrFail(userId);

    const existing = await this.usersRepository.findOne({
      where: { username: trimmed },
    });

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

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
  }

  async getLikedBooks(
    userId: string,
    q?: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<CollectionBookDto>> {
    const liked = await this.likesService.getUserLikedBooks(
      userId,
      q,
      page,
      pageSize,
    );

    const data = await Promise.all(
      liked.data.map(async (book) => this.enrichCollectionBook(userId, book)),
    );

    return { ...liked, data };
  }

  async getReadingList(
    userId: string,
    status?: ReadingStatus,
    q?: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<CollectionBookDto>> {
    const list = await this.readingListService.getUserReadingList(
      userId,
      status,
      q,
      page,
      pageSize,
    );

    const data = await Promise.all(
      list.data.map(async (book) =>
        this.enrichCollectionBook(userId, book, book.readingStatus),
      ),
    );

    return { ...list, data };
  }

  async getCollections(
    userId: string,
    collection: 'liked' | 'reading_list' | 'both',
    q?: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<CollectionBookDto>> {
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
      const book = await this.openLibraryService.getWork(olid);
      if (!book) {
        continue;
      }

      if (q && !this.matchesQuery(book, q)) {
        continue;
      }

      books.push(await this.enrichCollectionBook(userId, book, readingStatus));
    }

    const start = (page - 1) * pageSize;
    const data = books.slice(start, start + pageSize);
    return toPaginatedResult(data, books.length, page, pageSize);
  }

  private async enrichCollectionBook(
    userId: string,
    book: BookSummaryDto,
    readingStatus: ReadingStatus | null = null,
  ): Promise<CollectionBookDto> {
    const [likesCount, isLikedByUser, status] = await Promise.all([
      this.likesService.getCount(book.id),
      this.likesService.isLiked(userId, book.id),
      readingStatus ?? this.readingListService.getStatus(userId, book.id),
    ]);

    return {
      ...book,
      likesCount,
      isLikedByUser,
      readingStatus: status,
    };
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

  private async findUserOrFail(userId: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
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
