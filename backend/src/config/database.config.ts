import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../database/entities/user.entity';
import { Comment } from '../database/entities/comment.entity';
import { Like } from '../database/entities/like.entity';
import { ReadingListItem } from '../database/entities/reading-list-item.entity';

export const entities = [User, Like, Comment, ReadingListItem];

export const createDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const databaseUrl = configService.get<string>('databaseUrl');
  const nodeEnv = configService.get<string>('nodeEnv');

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured');
  }

  return {
    type: 'postgres',
    url: databaseUrl,
    entities,
    // Schema changes go through migrations only (except e2e test bootstrap).
    synchronize: nodeEnv === 'test',
    migrations: [__dirname + '/../database/migrations/*.{ts,js}'],
    migrationsRun: false,
    autoLoadEntities: true,
  };
};
