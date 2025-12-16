import { Router } from 'express';
import { prisma } from '@repo/database';

export const blogRouter = Router();

blogRouter.get('/', async (req, res) => {
  try {
    const { published, isPremium, categoryId } = req.query;

    const blogs = await prisma.blog.findMany({
      where: {
        ...(published !== undefined && { published: published === 'true' }),
        ...(isPremium !== undefined && { isPremium: isPremium === 'true' }),
        ...(categoryId && { categoryId: categoryId as string }),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        category: true,
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(blogs);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch blogs',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

blogRouter.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
          },
        },
        category: true,
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    await prisma.blog.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return res.json(blog);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch blog',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

blogRouter.post('/', async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      coverImage,
      published,
      isPremium,
      authorId,
      categoryId,
    } = req.body;

    const slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');

    const blog = await prisma.blog.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        coverImage,
        published: published || false,
        isPremium: isPremium || false,
        authorId,
        categoryId,
        publishedAt: published ? new Date() : null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        category: true,
      },
    });

    res.status(201).json(blog);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create blog',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});
