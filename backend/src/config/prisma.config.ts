import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "./env.config.js";
import { PrismaClient } from "../../generated/prisma/index.js";
import { Pool } from "pg";

const connectionString = `${env.DB_URL}`;

const pool = new Pool({
    connectionString,
    max: 20, // connection_limit (default: 10secs)
    idleTimeoutMillis: 20000, // Close idle connections after 20secs (default: 10secs)
    connectionTimeoutMillis: 30000 // pool_timeout (default: 10secs)
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter }); // prisma internally creates a connection pool

export default prisma;