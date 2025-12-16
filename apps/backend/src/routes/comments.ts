import { Router } from 'express';
import { prisma } from '@repo/database';

export const commentRouter = Router();

commentRouter.get('/', async (req, res) => {
  try {
    const { blogId } = req.query;

    const comments = await prisma.comment.findMany({
      where: blogId ? { blogId: blogId as string } : undefined,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        blog: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(comments);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch comments',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

commentRouter.post('/', async (req, res) => {
  try {
    const { content, authorId, blogId, parentId } = req.body;

    const comment = await prisma.comment.create({
      data: {
        content,
        authorId,
        blogId,
        parentId: parentId || null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create comment',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});
