import { ReadingStatus } from '../../database/entities/reading-list-item.entity';

export interface BookSummaryDto {
  id: string;
  title: string;
  authors: string[];
  description: string;
  coverUrl: string;
  publishedYear: number;
  isbn: string;
  pages: number;
  genre: string;
}

export interface BookDetailDto extends BookSummaryDto {
  likesCount: number;
  isLikedByUser: boolean;
  readingStatus: ReadingStatus | null;
}
