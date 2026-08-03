import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { normalizeOlid } from '../../common/books/book-id';
import {
  PaginatedResult,
  toPaginatedResult,
} from '../../common/dto/pagination.dto';
import { CommentsRepository } from '../../database/repositories/comments.repository';
import { UsersRepository } from '../../database/repositories/users.repository';
import { Comment } from '../../database/entities/comment.entity';

export interface CommentDto {
  id: string;
  bookId: string;
  userId: string;
  username: string;
  avatarUrl: string | null;
  content: string;
  createdAt: string;
  updatedAt: string | null;
}

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  async getByBook(
    olid: string,
    page = 1,
    pageSize = 5,
  ): Promise<PaginatedResult<CommentDto>> {
    const normalized = normalizeOlid(olid);
    const [comments, total] = await this.commentsRepository.findAndCountByOlid(
      normalized,
      (page - 1) * pageSize,
      pageSize,
    );

    return toPaginatedResult(
      comments.map((comment) => this.toDto(comment)),
      total,
      page,
      pageSize,
    );
  }

  async getByUser(
    userId: string,
    page = 1,
    pageSize = 10,
  ): Promise<PaginatedResult<CommentDto>> {
    const [comments, total] = await this.commentsRepository.findAndCountByUser(
      userId,
      (page - 1) * pageSize,
      pageSize,
    );

    return toPaginatedResult(
      comments.map((comment) => this.toDto(comment)),
      total,
      page,
      pageSize,
    );
  }

  async create(userId: string, olid: string, content: string): Promise<CommentDto> {
    const normalized = normalizeOlid(olid);
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const comment = this.commentsRepository.create({
      userId,
      olid: normalized,
      content: content.trim(),
    });

    const saved = await this.commentsRepository.save(comment);
    saved.user = user;
    return this.toDto(saved);
  }

  async update(
    userId: string,
    commentId: string,
    content: string,
  ): Promise<CommentDto> {
    const comment = await this.commentsRepository.findByIdWithUser(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    comment.content = content.trim();
    const saved = await this.commentsRepository.save(comment);
    return this.toDto(saved);
  }

  async delete(userId: string, commentId: string): Promise<void> {
    const comment = await this.commentsRepository.findById(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentsRepository.remove(comment);
  }

  private toDto(comment: Comment): CommentDto {
    return {
      id: comment.id,
      bookId: comment.olid,
      userId: comment.userId,
      username: comment.user?.username ?? 'Unknown',
      avatarUrl: comment.user?.avatarUrl ?? null,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt?.toISOString() ?? null,
    };
  }
}
