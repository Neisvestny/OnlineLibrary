import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { BookListQueryDto } from '../../../common/books/book-list-query.dto';
import { ReadingStatus } from '../../../database/entities/reading-list-item.entity';

export class CollectionsQueryDto extends BookListQueryDto {}

export class ReadingListQueryDto extends CollectionsQueryDto {
  @ApiPropertyOptional({ enum: ReadingStatus })
  @IsOptional()
  @IsEnum(ReadingStatus)
  status?: ReadingStatus;
}

const COLLECTION_SCOPES = ['liked', 'reading_list', 'both'] as const;

export class CollectionsScopeQueryDto extends CollectionsQueryDto {
  @ApiProperty({ enum: COLLECTION_SCOPES })
  @IsIn([...COLLECTION_SCOPES])
  collection!: (typeof COLLECTION_SCOPES)[number];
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
