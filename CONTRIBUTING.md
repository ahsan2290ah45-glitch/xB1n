# Contributing Guide

Thank you for your interest in contributing to this project!

## Development Workflow

1. **Clone and setup**

   ```bash
   npm install
   docker-compose up -d
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

2. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Write type-safe TypeScript
   - Keep components/functions focused and testable

4. **Test your changes**

   ```bash
   npm run lint
   npm run typecheck
   npm run format
   ```

5. **Commit your changes**
   - Write clear, descriptive commit messages
   - Husky will automatically run pre-commit checks

6. **Push and create a PR**
   ```bash
   git push origin feature/your-feature-name
   ```

## Code Style Guidelines

### TypeScript

- Use explicit types where helpful for clarity
- Avoid `any` - use `unknown` if type is truly unknown
- Prefix unused parameters with underscore: `_req`
- Use arrow functions for consistency

### React/Next.js

- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use TypeScript for props

### Express/Backend

- Use async/await for asynchronous operations
- Always handle errors properly
- Return appropriate HTTP status codes
- Use Prisma for all database operations

### Database

- Always create migrations for schema changes
- Never modify existing migrations
- Write descriptive migration names
- Test migrations in development first

## Project Structure

```
apps/
├── frontend/     # Next.js application
└── backend/      # Express API

packages/
└── database/     # Prisma ORM
```

## Database Changes

1. **Modify schema**

   ```bash
   # Edit packages/database/schema.prisma
   ```

2. **Create migration**

   ```bash
   npm run db:migrate
   # Enter a descriptive migration name
   ```

3. **Update seed data if needed**
   ```bash
   # Edit packages/database/seed.ts
   npm run db:seed
   ```

## Git Hooks

This project uses Husky for git hooks:

- **pre-commit**: Runs lint-staged to format and lint changed files
- Code is automatically formatted with Prettier
- ESLint checks are run on staged files

If you need to bypass hooks (not recommended):

```bash
git commit --no-verify
```

## Pull Request Guidelines

- Keep PRs focused on a single feature or fix
- Write a clear description of what changed and why
- Reference any related issues
- Ensure all checks pass
- Update documentation if needed

## Questions?

Open an issue for any questions or suggestions!
