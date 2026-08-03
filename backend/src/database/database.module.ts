import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createDatabaseConfig } from '../config/database.config';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import { Like } from './entities/like.entity';
import { Comment } from './entities/comment.entity';
import { ReadingListItem } from './entities/reading-list-item.entity';
import { UsersRepository } from './repositories/users.repository';
import { DatabaseSeederService } from './seeder/database-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        createDatabaseConfig(configService),
    }),
    TypeOrmModule.forFeature([User, Like, Comment, ReadingListItem]),
  ],
  providers: [UsersRepository, DatabaseSeederService],
  exports: [TypeOrmModule, UsersRepository],
})
export class DatabaseModule {}
