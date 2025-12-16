# Backend API

Express + TypeScript REST API with Prisma ORM.

## Development

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL="mysql://root:password@localhost:3306/fullstack_db"
BACKEND_PORT=4000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
```

## API Endpoints

### Health

- `GET /health` - Health check with database status

### Blogs

- `GET /api/blogs` - List all blogs (supports filters)
- `GET /api/blogs/:id` - Get blog by ID
- `POST /api/blogs` - Create new blog

### Users

- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user by ID

### Categories

- `GET /api/categories` - List all categories
- `GET /api/categories/:slug` - Get category by slug

### Comments

- `GET /api/comments?blogId=xxx` - Get comments for a blog
- `POST /api/comments` - Create new comment

## Project Structure

```
src/
├── index.ts          # Express app setup
└── routes/           # API route handlers
    ├── health.ts
    ├── blogs.ts
    ├── users.ts
    ├── categories.ts
    └── comments.ts
```
