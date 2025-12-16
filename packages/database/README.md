# Database Package

This package contains the Prisma schema, migrations, and database client for the application.

## Commands

- `npm run generate` - Generate Prisma Client
- `npm run push` - Push schema changes to database (dev only)
- `npm run migrate` - Create and run a migration
- `npm run migrate:deploy` - Deploy migrations in production
- `npm run studio` - Open Prisma Studio
- `npm run seed` - Seed the database with initial data

## Schema Overview

### User Model

- Multi-role support: USER, MODERATOR, ADMIN
- Multi-tier support: FREE, BASIC, PREMIUM, ENTERPRISE
- Relationships: blogs, comments, subscriptions

### Blog Model

- Content with title, slug, content, excerpt
- Premium content flag
- Published/draft status
- Relationships: author, category, comments

### Comment Model

- Nested comments support (parent-child)
- Relationships: author, blog, parent, replies

### Category Model

- Unique slugs for SEO
- Relationships: blogs

### Subscription Model

- Status tracking: ACTIVE, CANCELLED, EXPIRED, TRIAL
- Start and end dates
- Relationships: user

### PremiumAccess Model

- Feature-tier mapping for access control
- Enable/disable features per tier

## Usage

```typescript
import { prisma } from '@repo/database';

// Query users
const users = await prisma.user.findMany();

// Create a blog
const blog = await prisma.blog.create({
  data: {
    title: 'My Blog Post',
    slug: 'my-blog-post',
    content: 'Blog content...',
    authorId: 'user-id',
  },
});
```
