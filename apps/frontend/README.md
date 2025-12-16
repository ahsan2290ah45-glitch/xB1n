# Frontend Application

Next.js 14 application with TypeScript and Tailwind CSS.

## Development

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run ESLint
npm run typecheck   # Run TypeScript type checking
```

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL="mysql://root:password@localhost:3306/fullstack_db"
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Features

- **App Router** - Using Next.js 14 App Router
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling
- **API Integration** - Connected to Express backend

## Project Structure

```
src/
├── app/
│   ├── layout.tsx    # Root layout
│   ├── page.tsx      # Home page
│   └── globals.css   # Global styles
└── lib/
    └── api.ts        # API client functions
```

## Adding New Pages

Create new routes in the `src/app` directory:

```
src/app/
├── blog/
│   ├── page.tsx           # /blog
│   └── [id]/
│       └── page.tsx       # /blog/:id
```
