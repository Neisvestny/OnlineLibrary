import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../dto/pagination.dto';
import { BOOK_SORT_OPTIONS, BookSortOption } from './book-sort';

export class BookListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search query within results' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ description: 'Exact genre / subject match' })
  @IsOptional()
  @IsString()
  genre?: string;

  @ApiPropertyOptional({ description: 'Minimum published year' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  yearFrom?: number;

  @ApiPropertyOptional({ description: 'Maximum published year' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  yearTo?: number;

  @ApiPropertyOptional({ enum: BOOK_SORT_OPTIONS })
  @IsOptional()
  @IsIn([...BOOK_SORT_OPTIONS])
  sort?: BookSortOption;
}
