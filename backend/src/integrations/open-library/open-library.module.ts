import { Module } from '@nestjs/common';
import { OpenLibraryCache } from './open-library.cache';
import { OpenLibraryService } from './open-library.service';

@Module({
  providers: [OpenLibraryCache, OpenLibraryService],
  exports: [OpenLibraryService],
})
export class OpenLibraryModule {}
