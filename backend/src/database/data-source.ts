import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { resolve } from 'path';
import { config as loadEnv } from 'dotenv';
import { User } from './entities/user.entity';
import { Like } from './entities/like.entity';
import { Comment } from './entities/comment.entity';
import { ReadingListItem } from './entities/reading-list-item.entity';

loadEnv({ path: resolve(__dirname, '../../.env') });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run migrations');
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: databaseUrl,
  entities: [User, Like, Comment, ReadingListItem],
  migrations: [resolve(__dirname, './migrations/*.{ts,js}')],
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
