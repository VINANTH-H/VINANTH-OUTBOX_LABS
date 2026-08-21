import 'dotenv/config'; // Ensure env variables are loaded first!
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Create a Postgres connection pool
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

// Create a single instance of the Prisma Client
export const prisma = new PrismaClient({ adapter });
