# Lanka Rides CMS — Sri Lanka Transport Website & Admin Panel

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Prisma**, and **Neon PostgreSQL**.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Fill in `.env` when ready (Neon `DATABASE_URL` + `DIRECT_URL`, plus `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
3. Generate Prisma Client:
   ```bash
   npm run db:generate
   ```
4. Once Neon DB is added to `.env`, push the schema and seed starter Sri Lanka transport data:
   ```bash
   npm run db:push
   npm run db:seed
   ```
5. Start development server:
   ```bash
   npm run dev
   ```
