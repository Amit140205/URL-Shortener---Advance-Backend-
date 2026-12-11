import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "./env.config.js";
import { PrismaClient } from "../../generated/prisma/index.js";

const connectionString = `${env.DB_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default prisma;