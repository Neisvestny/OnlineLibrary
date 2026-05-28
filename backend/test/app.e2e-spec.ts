import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  createTestApp,
  mockBookSummary,
  TEST_BOOK_OLID,
} from './helpers';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-jwt-secret-for-e2e-tests-only';
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5432/online_library_test';

    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('auth', () => {
    it('registers a user and logs in with JWT', async () => {
      const suffix = Date.now();
      const username = `e2e_user_${suffix}`;
      const email = `e2e_${suffix}@example.com`;
      const password = 'password123';

      const registerResponse = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ username, email, password })
        .expect(201);

      expect(registerResponse.body).toMatchObject({
        username,
        email,
      });
      expect(registerResponse.body.id).toBeDefined();

      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username, password })
        .expect(201);

      expect(loginResponse.body.accessToken).toEqual(expect.any(String));
      expect(loginResponse.body.user).toMatchObject({ username, email });
    });

    it('returns unified error format for invalid login', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username: 'nonexistent_user_xyz', password: 'wrong' })
        .expect(401);

      expect(response.body).toMatchObject({
        statusCode: 401,
        message: 'Invalid username or password',
        error: expect.any(String),
        timestamp: expect.any(String),
        path: '/api/auth/login',
      });
    });
  });

  describe('books like', () => {
    it('likes and unlikes a book for an authenticated user', async () => {
      const suffix = Date.now();
      const username = `like_user_${suffix}`;
      const email = `like_${suffix}@example.com`;
      const password = 'password123';

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ username, email, password })
        .expect(201);

      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ username, password })
        .expect(201);

      const token = loginResponse.body.accessToken as string;

      const likeResponse = await request(app.getHttpServer())
        .post(`/api/books/${TEST_BOOK_OLID}/like`)
        .set('Authorization', `Bearer ${token}`)
        .expect(201);

      expect(likeResponse.body).toMatchObject({
        id: mockBookSummary.id,
        title: mockBookSummary.title,
        isLikedByUser: true,
        likesCount: 1,
      });

      const unlikeResponse = await request(app.getHttpServer())
        .delete(`/api/books/${TEST_BOOK_OLID}/like`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(unlikeResponse.body).toMatchObject({
        isLikedByUser: false,
        likesCount: 0,
      });
    });
  });
});
