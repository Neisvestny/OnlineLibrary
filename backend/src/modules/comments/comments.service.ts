import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaginatedResult,
  toPaginatedResult,
} from '../../common/dto/pagination.dto';
import { Comment } from '../../database/entities/comment.entity';
import { User } from '../../database/entities/user.entity';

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
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async getByBook(
    olid: string,
    page = 1,
    pageSize = 5,
  ): Promise<PaginatedResult<CommentDto>> {
    const normalized = this.normalizeOlid(olid);
    const [comments, total] = await this.commentsRepository.findAndCount({
      where: { olid: normalized },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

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
    const [comments, total] = await this.commentsRepository.findAndCount({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return toPaginatedResult(
      comments.map((comment) => this.toDto(comment)),
      total,
      page,
      pageSize,
    );
  }

  async create(userId: string, olid: string, content: string): Promise<CommentDto> {
    const normalized = this.normalizeOlid(olid);
    const user = await this.usersRepository.findOne({ where: { id: userId } });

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
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
      relations: ['user'],
    });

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
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
    });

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

  private normalizeOlid(olid: string): string {
    const match = olid.match(/OL\d+W/i);
    if (!match) {
      throw new NotFoundException(`Invalid book id: ${olid}`);
    }
    return match[0].toUpperCase();
  }
}
