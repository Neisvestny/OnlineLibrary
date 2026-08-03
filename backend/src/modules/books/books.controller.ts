import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import {
  PaginationQueryDto,
  resolvePagination,
} from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { BooksService } from './books.service';
import {
  CreateCommentDto,
  UpdateReadingStatusDto,
} from './dto/book-actions.dto';
import { BooksSearchQueryDto } from './dto/books-search-query.dto';

@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search books via Open Library' })
  search(@Query() query: BooksSearchQueryDto) {
    const { page, pageSize } = resolvePagination(query);
    return this.booksService.search(
      {
        q: query.q,
        genre: query.genre,
        yearFrom: query.yearFrom,
        yearTo: query.yearTo,
        sort: query.sort,
      },
      page,
      pageSize,
    );
  }

  @Get(':olid/comments')
  @ApiOperation({ summary: 'List public comments for a book' })
  getComments(
    @Param('olid') olid: string,
    @Query() query: PaginationQueryDto,
  ) {
    const { page, pageSize } = resolvePagination(query);
    return this.booksService.getComments(olid, page, pageSize);
  }

  @Post(':olid/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a comment on a book' })
  createComment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('olid') olid: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.booksService.createComment(user.id, olid, dto.content);
  }

  @Post(':olid/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Like a book' })
  likeBook(
    @CurrentUser() user: AuthenticatedUser,
    @Param('olid') olid: string,
  ) {
    return this.booksService.likeBook(user.id, olid);
  }

  @Delete(':olid/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Remove like from a book' })
  unlikeBook(
    @CurrentUser() user: AuthenticatedUser,
    @Param('olid') olid: string,
  ) {
    return this.booksService.unlikeBook(user.id, olid);
  }

  @Put(':olid/reading-status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Set or clear reading list status for a book' })
  setReadingStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('olid') olid: string,
    @Body() dto: UpdateReadingStatusDto,
  ) {
    return this.booksService.setReadingStatus(user.id, olid, dto.status ?? null);
  }

  @Get(':olid')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get book details with likes and reading status' })
  getBook(
    @Param('olid') olid: string,
    @CurrentUser() user: AuthenticatedUser | null,
  ) {
    return this.booksService.getByOlid(olid, user?.id);
  }
}
