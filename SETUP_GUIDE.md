# Quick Setup Guide

Follow these steps to get the project up and running:

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Setup Environment Variables

```bash
# Copy the example files
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

**Important:** Update `JWT_SECRET` with a secure value in production!

## Step 3: Start the Database

```bash
# Start MySQL with Docker Compose
docker-compose up -d

# Verify it's running
docker-compose ps
```

Wait 10-15 seconds for MySQL to fully initialize.

## Step 4: Generate Prisma Client

```bash
npm run db:generate
```

## Step 5: Run Database Migrations

```bash
npm run db:migrate
```

When prompted for a migration name, enter: `init`

This will:

- Create all database tables
- Generate migration files in `packages/database/prisma/migrations/`

## Step 6: Seed the Database

```bash
npm run db:seed
```

This creates test users, categories, blogs, and sample data.

## Step 7: Start Development Servers

```bash
# Start both frontend and backend
npm run dev
```

This will start:

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000

## Verify Setup

1. **Check backend health**: http://localhost:4000/health
2. **View frontend**: http://localhost:3000
3. **Open Prisma Studio**: `npm run db:studio` (opens at http://localhost:5555)

## Test Accounts

After seeding, you can use these accounts:

| Email               | Password   | Role  | Tier       |
| ------------------- | ---------- | ----- | ---------- |
| admin@example.com   | admin123   | ADMIN | ENTERPRISE |
| premium@example.com | premium123 | USER  | PREMIUM    |
| basic@example.com   | basic123   | USER  | BASIC      |
| user@example.com    | user123    | USER  | FREE       |

## Troubleshooting

### Port already in use

Change the port in `.env`:

```env
BACKEND_PORT=4001
```

### Database connection failed

```bash
# Restart the database
docker-compose restart mysql

# Check logs
docker-compose logs mysql
```

### Prisma errors

```bash
# Regenerate Prisma client
npm run db:generate

# Reset database (WARNING: deletes all data)
cd packages/database
npx prisma migrate reset
```

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Explore the API at http://localhost:4000/api
- Check out [apps/backend/README.md](./apps/backend/README.md) for API documentation
- Check out [apps/frontend/README.md](./apps/frontend/README.md) for frontend documentation
