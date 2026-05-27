import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Like } from '../../database/entities/like.entity';
import { OpenLibraryModule } from '../../integrations/open-library/open-library.module';
import { LikesService } from './likes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Like]), OpenLibraryModule],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}
