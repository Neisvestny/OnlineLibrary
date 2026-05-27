import {
  Body,
  Controller,
  Get,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import {
  PaginationQueryDto,
  resolvePagination,
} from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CommentsService } from '../comments/comments.service';
import { UsersService } from './users.service';
import {
  CollectionsQueryDto,
  CollectionsScopeQueryDto,
  ReadingListQueryDto,
  UpdateAvatarDto,
  UpdatePasswordDto,
  UpdateUsernameDto,
} from './dto/users.dto';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly commentsService: CommentsService,
  ) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user profile' })
  getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.getProfile(user.id);
  }

  @Patch('me/username')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update username' })
  updateUsername(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateUsernameDto,
  ) {
    return this.usersService.updateUsername(user.id, dto.username);
  }

  @Patch('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update avatar URL' })
  updateAvatar(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateAvatarDto,
  ) {
    return this.usersService.updateAvatar(user.id, dto.avatarUrl);
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Change password' })
  async updatePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePasswordDto,
  ) {
    await this.usersService.updatePassword(
      user.id,
      dto.currentPassword,
      dto.newPassword,
    );
    return { success: true };
  }

  @Get('me/likes')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List liked books' })
  getLikes(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: CollectionsQueryDto,
  ) {
    const { page, pageSize } = resolvePagination(query);
    return this.usersService.getLikedBooks(user.id, query.q, page, pageSize);
  }

  @Get('me/reading-list')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List reading list' })
  getReadingList(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ReadingListQueryDto,
  ) {
    const { page, pageSize } = resolvePagination(query);
    return this.usersService.getReadingList(
      user.id,
      query.status,
      query.q,
      page,
      pageSize,
    );
  }

  @Get('me/collections')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List combined collections' })
  getCollections(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: CollectionsScopeQueryDto,
  ) {
    const { page, pageSize } = resolvePagination(query);
    return this.usersService.getCollections(
      user.id,
      query.collection,
      query.q,
      page,
      pageSize,
    );
  }

  @Get('me/comments')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List user comments' })
  getComments(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const { page, pageSize } = resolvePagination(query);
    return this.commentsService.getByUser(user.id, page, pageSize);
  }
}
