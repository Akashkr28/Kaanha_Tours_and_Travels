import { PrismaClient } from '@prisma/client';

/** One database connection pool shared by the website and the billing admin. */
export const prisma = new PrismaClient();
