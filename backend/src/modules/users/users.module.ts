import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/user.entity';
import { UsersRepository } from '../../database/repositories/users.repository';
import { OpenLibraryModule } from '../../integrations/open-library/open-library.module';
import { LikesModule } from '../likes/likes.module';
import { ReadingListModule } from '../reading-list/reading-list.module';
import { CommentsModule } from '../comments/comments.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    OpenLibraryModule,
    LikesModule,
    ReadingListModule,
    CommentsModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}
