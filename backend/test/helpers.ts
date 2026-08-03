import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import {
  BookSummaryDto,
  OpenLibraryService,
} from '../src/integrations/open-library/open-library.service';

export const TEST_BOOK_OLID = 'OL45804W';

export const mockBookSummary: BookSummaryDto = {
  id: TEST_BOOK_OLID,
  title: 'Test Book',
  authors: ['Test Author'],
  description: 'A book used in e2e tests.',
  coverUrl: 'https://covers.openlibrary.org/b/id/1-L.jpg',
  publishedYear: 2020,
  isbn: '9780000000000',
  pages: 200,
  genre: 'Fiction',
};

export async function createTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(OpenLibraryService)
    .useValue({
      search: jest.fn().mockResolvedValue({
        items: [],
        total: 0,
        facets: {
          genres: [],
          minYear: 1800,
          maxYear: new Date().getFullYear(),
        },
      }),
      getWork: jest.fn().mockResolvedValue(mockBookSummary),
      extractOlid: (keyOrOlid: string) => {
        if (!keyOrOlid) {
          return null;
        }

        if (keyOrOlid.startsWith('/works/')) {
          return keyOrOlid.replace('/works/', '').toUpperCase();
        }

        if (/^OL\d+W$/i.test(keyOrOlid)) {
          return keyOrOlid.toUpperCase();
        }

        return null;
      },
    })
    .compile();

  const app = moduleFixture.createNestApplication({
    bufferLogs: true,
  });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.init();

  return app;
}
