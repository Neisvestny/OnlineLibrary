import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ReadingListItem,
  ReadingStatus,
} from '../entities/reading-list-item.entity';

@Injectable()
export class ReadingListRepository {
  constructor(
    @InjectRepository(ReadingListItem)
    private readonly repo: Repository<ReadingListItem>,
  ) {}

  findByUserAndOlid(
    userId: string,
    olid: string,
  ): Promise<ReadingListItem | null> {
    return this.repo.findOne({ where: { userId, olid } });
  }

  findByUser(
    userId: string,
    status?: ReadingStatus,
  ): Promise<ReadingListItem[]> {
    return this.repo.find({
      where: status ? { userId, status } : { userId },
      order: { updatedAt: 'DESC' },
    });
  }

  create(data: Partial<ReadingListItem>): ReadingListItem {
    return this.repo.create(data);
  }

  save(item: ReadingListItem): Promise<ReadingListItem> {
    return this.repo.save(item);
  }

  remove(item: ReadingListItem): Promise<ReadingListItem> {
    return this.repo.remove(item);
  }
}
