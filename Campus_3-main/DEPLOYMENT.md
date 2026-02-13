# Campus Portal - Deployment Guide

## Prerequisites

- Node.js 18+
- npm or yarn

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|----------|----------|-------------|
| DATABASE_URL | Yes | SQLite: `file:./dev.db` or PostgreSQL connection string |
| JWT_SECRET | Yes | Secret for JWT tokens (use strong random string in production) |
| OPENAI_API_KEY | No | For AI chat (optional) |
| ANTHROPIC_API_KEY | No | Alternative for AI chat |

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Database setup**
   ```bash
   npm run db:push
   # or for migrations: npm run db:migrate
   ```

3. **Seed data (optional)**
   ```bash
   npm run db:seed
   ```

4. **Build**
   ```bash
   npm run build
   ```

5. **Start**
   ```bash
   npm run start
   ```

## Development

```bash
npm run dev
```

## Deployment Checklist

- [ ] Set strong JWT_SECRET
- [ ] Use production database (PostgreSQL recommended for production)
- [ ] Enable HTTPS
- [ ] Configure CORS if using separate frontend
- [ ] Set up file storage (S3/Cloudinary) for uploads in production
- [ ] Add error tracking (Sentry)
- [ ] Configure backups for database

## Scripts

| Script | Description |
|--------|-------------|
| npm run build | Production build |
| npm run dev | Development server |
| npm run start | Start production server |
| npm run db:generate | Generate Prisma client |
| npm run db:push | Push schema to database |
| npm run db:migrate | Run migrations |
| npm run db:seed | Seed database |
| npm run db:studio | Open Prisma Studio |
