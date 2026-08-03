import env from 'env-var';

export const configuration = () => {
  const nodeEnv = env
    .get('NODE_ENV')
    .default('development')
    .asEnum(['development', 'production', 'test']);

  return {
    nodeEnv,
    port: env.get('PORT').default(3001).asPortNumber(),
    databaseUrl: env.get('DATABASE_URL').required().asString(),
    jwt: {
      secret: env.get('JWT_SECRET').required().asString(),
      expiresIn: env.get('JWT_EXPIRES_IN').default('7d').asString(),
    },
    openLibrary: {
      baseUrl: env
        .get('OPEN_LIBRARY_BASE_URL')
        .default('https://openlibrary.org')
        .asUrlString(),
    },
    cacheTtlSeconds: env.get('CACHE_TTL_SECONDS').default(1800).asIntPositive(),
    corsOrigins: env
      .get('CORS_ORIGIN')
      .default('http://localhost:5173')
      .asArray(','),
    swaggerEnabled:
      nodeEnv !== 'production' &&
      env.get('ENABLE_SWAGGER').default('true').asBoolStrict(),
    seedDemoUser: env
      .get('SEED_DEMO_USER')
      .default(nodeEnv === 'development' ? 'true' : 'false')
      .asBoolStrict(),
  };
};

export type AppConfig = ReturnType<typeof configuration>;
