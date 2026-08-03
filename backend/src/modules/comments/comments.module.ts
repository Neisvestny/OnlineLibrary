import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from '../../database/entities/comment.entity';
import { User } from '../../database/entities/user.entity';
import { CommentsRepository } from '../../database/repositories/comments.repository';
import { UsersRepository } from '../../database/repositories/users.repository';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

@Module({
  imports: [TypeOrmModule.forFeature([Comment, User])],
  controllers: [CommentsController],
  providers: [CommentsService, CommentsRepository, UsersRepository],
  exports: [CommentsService],
})
export class CommentsModule {}
