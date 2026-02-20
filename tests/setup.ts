import { beforeAll, afterAll } from '@jest/globals';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { config } from '../src/config/environment';

// Use test database URL from environment or fallback to derived one
// Override DATABASE_URL for the Prisma Client used in tests
const testDbUrl = process.env.DATABASE_URL || config.databaseUrl.replace(':5435/', ':5436/').replace('/haple_db', '/haple_test');
process.env.DATABASE_URL = testDbUrl;

const pool = new pg.Pool({ connectionString: testDbUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

beforeAll(async () => {
  // Ensure database is clean before tests run
  // We use truncate to clear tables while keeping the schema
  try {
    await prisma.$executeRaw`TRUNCATE TABLE "users" CASCADE;`;
    await prisma.$executeRaw`TRUNCATE TABLE "categories" CASCADE;`;
    await prisma.$executeRaw`TRUNCATE TABLE "businesses" CASCADE;`;
    await prisma.$executeRaw`TRUNCATE TABLE "views" CASCADE;`;
    await prisma.$executeRaw`TRUNCATE TABLE "clicks" CASCADE;`;
    await prisma.$executeRaw`TRUNCATE TABLE "shares" CASCADE;`;
  } catch (error) {
    console.error('Error truncating tables:', error);
  }
});

afterAll(async () => {
  await prisma.$disconnect();
  await pool.end();
});

export { prisma };
