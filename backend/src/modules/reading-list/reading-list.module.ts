import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReadingListItem } from '../../database/entities/reading-list-item.entity';
import { ReadingListRepository } from '../../database/repositories/reading-list.repository';
import { OpenLibraryModule } from '../../integrations/open-library/open-library.module';
import { ReadingListService } from './reading-list.service';

@Module({
  imports: [TypeOrmModule.forFeature([ReadingListItem]), OpenLibraryModule],
  providers: [ReadingListService, ReadingListRepository],
  exports: [ReadingListService],
})
export class ReadingListModule {}
