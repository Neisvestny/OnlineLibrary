import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';
import { ReadingStatus } from '../../../database/entities/reading-list-item.entity';

export class CollectionsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search query within collection' })
  @IsOptional()
  @IsString()
  q?: string;
}

export class ReadingListQueryDto extends CollectionsQueryDto {
  @ApiPropertyOptional({ enum: ReadingStatus })
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;
}

export class CollectionsScopeQueryDto extends CollectionsQueryDto {
  @ApiProperty({ enum: ['liked', 'reading_list', 'both'] })
  @IsString()
  collection!: 'liked' | 'reading_list' | 'both';
}

export class UpdateUsernameDto {
  @ApiProperty({ minLength: 3, maxLength: 32 })
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  username!: string;
}

export class UpdateEmailDto {
  @ApiProperty({ example: 'reader42@mail.com' })
  @IsEmail()
  @MaxLength(255)
  email!: string;
}

export class UpdatePasswordDto {
  @ApiProperty()
  @IsString()
  currentPassword!: string;

  @ApiProperty({ minLength: 6 })
  @IsString()
  @MinLength(6)
  newPassword!: string;
}

export class UpdateAvatarDto {
  @ApiPropertyOptional({
    nullable: true,
    description: 'Image URL (http/https) or null to remove',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  avatarUrl?: string | null;
}
