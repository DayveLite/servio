import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import env from './env.js';

const globalForPrisma = global;

const pgClient = new pg.Client({
  connectionString: env.DATABASE_URL,
});

await pgClient.connect();

const adapter = new PrismaPg(pgClient);

export const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

export default db;
