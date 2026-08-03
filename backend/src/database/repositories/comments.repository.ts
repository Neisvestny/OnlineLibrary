import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from '../entities/comment.entity';

@Injectable()
export class CommentsRepository {
  constructor(
    @InjectRepository(Comment)
    private readonly repo: Repository<Comment>,
  ) {}

  findAndCountByOlid(
    olid: string,
    skip: number,
    take: number,
  ): Promise<[Comment[], number]> {
    return this.repo.findAndCount({
      where: { olid },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  findAndCountByUser(
    userId: string,
    skip: number,
    take: number,
  ): Promise<[Comment[], number]> {
    return this.repo.findAndCount({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  findByIdWithUser(id: string): Promise<Comment | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  findById(id: string): Promise<Comment | null> {
    return this.repo.findOne({ where: { id } });
  }

  create(data: Partial<Comment>): Comment {
    return this.repo.create(data);
  }

  save(comment: Comment): Promise<Comment> {
    return this.repo.save(comment);
  }

  remove(comment: Comment): Promise<Comment> {
    return this.repo.remove(comment);
  }
}
