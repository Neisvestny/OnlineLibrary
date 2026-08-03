import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Like } from '../../database/entities/like.entity';
import { LikesRepository } from '../../database/repositories/likes.repository';
import { OpenLibraryModule } from '../../integrations/open-library/open-library.module';
import { LikesService } from './likes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Like]), OpenLibraryModule],
  providers: [LikesService, LikesRepository],
  exports: [LikesService],
})
export class LikesModule {}
