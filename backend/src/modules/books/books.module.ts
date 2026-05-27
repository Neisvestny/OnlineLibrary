import { Module } from '@nestjs/common';
import { OpenLibraryModule } from '../../integrations/open-library/open-library.module';
import { CommentsModule } from '../comments/comments.module';
import { LikesModule } from '../likes/likes.module';
import { ReadingListModule } from '../reading-list/reading-list.module';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

@Module({
  imports: [
    OpenLibraryModule,
    LikesModule,
    ReadingListModule,
    CommentsModule,
  ],
  controllers: [BooksController],
  providers: [BooksService],
})
export class BooksModule {}
