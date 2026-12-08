import { PrismaClient } from '@prisma/client';

const prismaGlobal = globalThis as unknown as { prisma?: PrismaClient };

export function isDatabaseConfigured(): boolean {
	return Boolean(process.env.DATABASE_URL?.trim());
}

const existingClient = prismaGlobal.prisma;
const hasDriverModel =
	existingClient && typeof (existingClient as unknown as { driver?: unknown }).driver === 'object';

export const prisma = hasDriverModel ? existingClient : new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
	prismaGlobal.prisma = prisma;
}
