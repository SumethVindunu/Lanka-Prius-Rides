import { PrismaClient } from '@prisma/client';

const prismaGlobal = globalThis as unknown as { prisma?: PrismaClient };

export function isDatabaseConfigured(): boolean {
	return Boolean(process.env.DATABASE_URL?.trim());
}

export const prisma = prismaGlobal.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
	prismaGlobal.prisma = prisma;
}
