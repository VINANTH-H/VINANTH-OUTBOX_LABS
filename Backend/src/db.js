"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
require("dotenv/config"); // Ensure env variables are loaded first!
const pg_1 = require("pg");
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("@prisma/client");
// Create a Postgres connection pool
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new adapter_pg_1.PrismaPg(pool);
// Create a single instance of the Prisma Client
exports.prisma = new client_1.PrismaClient({ adapter });
//# sourceMappingURL=db.js.map