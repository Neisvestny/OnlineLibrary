import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class BooksSearchQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  q?: string;
}
