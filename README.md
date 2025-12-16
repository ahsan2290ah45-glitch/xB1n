# Full-Stack Monorepo - Next.js + Express + Prisma

A modern full-stack application built with a monorepo structure featuring Next.js frontend, Express backend, Prisma ORM, and MySQL database.

## 🏗️ Architecture

This project uses a monorepo structure with workspaces:

```
├── apps/
│   ├── frontend/          # Next.js 14 application
│   └── backend/           # Express + TypeScript API
├── packages/
│   └── database/          # Prisma schema and client
├── docker-compose.yml     # MySQL database setup
└── package.json           # Root workspace configuration
```

## 🚀 Tech Stack

### Frontend

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React 18** - UI library

### Backend

- **Express** - Node.js web framework
- **TypeScript** - Type-safe development
- **Prisma** - Modern ORM
- **JWT** - Authentication
- **CORS** - Cross-origin resource sharing

### Database

- **MySQL 8.0** - Relational database
- **Prisma** - Schema management and migrations

### DevOps & Tooling

- **Docker Compose** - Local database container
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **lint-staged** - Pre-commit formatting

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Docker** and **Docker Compose** (for MySQL)

## 🛠️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install all dependencies
npm install
```

### 2. Environment Configuration

Create `.env` files in the required locations:

#### Root `.env` (copy from `.env.example`)

```bash
cp .env.example .env
```

#### Backend `.env`

```bash
cp apps/backend/.env.example apps/backend/.env
```

#### Frontend `.env`

```bash
cp apps/frontend/.env.example apps/frontend/.env
```

### 3. Start MySQL Database

```bash
# Start MySQL container
docker-compose up -d

# Check if MySQL is running
docker-compose ps
```

The database will be available at:

- **Host:** localhost
- **Port:** 3306
- **Database:** fullstack_db
- **Username:** root
- **Password:** password

### 4. Setup Database Schema

```bash
# Generate Prisma client
npm run db:generate

# Run migrations to create database tables
npm run db:migrate

# Seed the database with initial data
npm run db:seed
```

### 5. Start Development Servers

```bash
# Start both frontend and backend concurrently
npm run dev

# Or start them individually:
npm run dev:frontend  # Frontend on http://localhost:3000
npm run dev:backend   # Backend on http://localhost:4000
```

## 📝 Environment Variables

### Root `.env`

```env
DATABASE_URL="mysql://root:password@localhost:3306/fullstack_db"
BACKEND_PORT=4000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Backend-Specific (`apps/backend/.env`)

```env
DATABASE_URL="mysql://root:password@localhost:3306/fullstack_db"
BACKEND_PORT=4000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
```

### Frontend-Specific (`apps/frontend/.env`)

```env
DATABASE_URL="mysql://root:password@localhost:3306/fullstack_db"
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**⚠️ Important:** Change `JWT_SECRET` in production!

## 🗄️ Database Schema

The database includes the following tables:

### Users

- Multi-role system: `USER`, `MODERATOR`, `ADMIN`
- Multi-tier system: `FREE`, `BASIC`, `PREMIUM`, `ENTERPRISE`
- User profiles with avatar and bio

### Blogs

- Title, content, excerpt, cover image
- Published/draft status
- Premium content flag
- View count tracking
- Category association
- Author relationship

### Comments

- Nested comments (parent-child relationships)
- Author and blog associations

### Categories

- Unique slugs for SEO
- Blog categorization

### Subscriptions

- User subscription tracking
- Status: `ACTIVE`, `CANCELLED`, `EXPIRED`, `TRIAL`
- Start and end dates

### Premium Access

- Feature-tier mapping
- Access control for premium features

## 👥 Seed Data

After running `npm run db:seed`, the following test accounts are available:

| Email               | Password   | Role  | Tier       |
| ------------------- | ---------- | ----- | ---------- |
| admin@example.com   | admin123   | ADMIN | ENTERPRISE |
| premium@example.com | premium123 | USER  | PREMIUM    |
| basic@example.com   | basic123   | USER  | BASIC      |
| user@example.com    | user123    | USER  | FREE       |

## 📦 Available Scripts

### Root Level

- `npm run dev` - Start both frontend and backend
- `npm run build` - Build all workspaces
- `npm run lint` - Lint all workspaces
- `npm run format` - Format code with Prettier
- `npm run typecheck` - Type-check all workspaces

### Database

- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:seed` - Seed database with initial data
- `npm run db:studio` - Open Prisma Studio

### Frontend

- `npm run dev:frontend` - Start Next.js dev server
- `npm run build:frontend` - Build Next.js app

### Backend

- `npm run dev:backend` - Start Express dev server
- `npm run build:backend` - Build Express app

## 🔌 API Endpoints

### Health Check

- `GET /health` - Check API and database status

### Blogs

- `GET /api/blogs` - List all blogs (with filters)
- `GET /api/blogs/:id` - Get single blog by ID
- `POST /api/blogs` - Create new blog

### Users

- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user profile

### Categories

- `GET /api/categories` - List all categories
- `GET /api/categories/:slug` - Get category by slug

### Comments

- `GET /api/comments?blogId=xxx` - Get comments for a blog
- `POST /api/comments` - Create new comment

## 🧪 Database Migrations

### Create a new migration

```bash
npm run db:migrate
# Follow the prompts to name your migration
```

### View database in Prisma Studio

```bash
npm run db:studio
# Opens http://localhost:5555
```

### Reset database (WARNING: Deletes all data)

```bash
cd packages/database
npx prisma migrate reset
```

## 🐳 Docker Commands

```bash
# Start MySQL
docker-compose up -d

# Stop MySQL
docker-compose down

# View logs
docker-compose logs -f mysql

# Stop and remove volumes (deletes database)
docker-compose down -v
```

## 🎨 Code Style

This project uses:

- **ESLint** for code linting
- **Prettier** for code formatting
- **Husky** for git hooks
- **lint-staged** for pre-commit checks

Code is automatically formatted on commit.

## 📂 Project Structure

```
fullstack-monorepo/
├── apps/
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── app/           # Next.js App Router pages
│   │   │   └── lib/           # Utility functions
│   │   ├── public/            # Static assets
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── backend/
│       ├── src/
│       │   ├── routes/        # API route handlers
│       │   └── index.ts       # Express app setup
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── database/
│       ├── src/
│       │   └── index.ts       # Prisma client export
│       ├── schema.prisma      # Database schema
│       ├── seed.ts            # Seed script
│       └── package.json
│
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── .gitignore
```

## 🚦 Getting Started Checklist

- [ ] Install Node.js >= 18
- [ ] Install Docker and Docker Compose
- [ ] Clone the repository
- [ ] Run `npm install`
- [ ] Copy `.env.example` to `.env` files
- [ ] Start MySQL with `docker-compose up -d`
- [ ] Generate Prisma client with `npm run db:generate`
- [ ] Run migrations with `npm run db:migrate`
- [ ] Seed database with `npm run db:seed`
- [ ] Start development servers with `npm run dev`
- [ ] Visit http://localhost:3000 (frontend)
- [ ] Visit http://localhost:4000/health (backend)

## 🔧 Troubleshooting

### Database connection issues

```bash
# Check if MySQL is running
docker-compose ps

# Restart MySQL
docker-compose restart mysql

# Check logs
docker-compose logs mysql
```

### Port already in use

```bash
# Change ports in .env files:
BACKEND_PORT=4001  # or any available port
```

### Prisma client out of sync

```bash
npm run db:generate
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Express Documentation](https://expressjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [MySQL Documentation](https://dev.mysql.com/doc/)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development.
