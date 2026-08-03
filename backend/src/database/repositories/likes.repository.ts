import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from '../entities/like.entity';

@Injectable()
export class LikesRepository {
  constructor(
    @InjectRepository(Like)
    private readonly repo: Repository<Like>,
  ) {}

  findByUserAndOlid(userId: string, olid: string): Promise<Like | null> {
    return this.repo.findOne({ where: { userId, olid } });
  }

  countByOlid(olid: string): Promise<number> {
    return this.repo.count({ where: { olid } });
  }

  countByUserAndOlid(userId: string, olid: string): Promise<number> {
    return this.repo.count({ where: { userId, olid } });
  }

  findOlidsByUser(userId: string): Promise<Like[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  create(data: Partial<Like>): Like {
    return this.repo.create(data);
  }

  save(like: Like): Promise<Like> {
    return this.repo.save(like);
  }

  remove(like: Like): Promise<Like> {
    return this.repo.remove(like);
  }
}
