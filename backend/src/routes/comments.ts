import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma';
import { AuthRequest, authenticateToken, requirePremium } from '../middleware/auth';

const router = express.Router();

// Create comment (with premium access control)
router.post('/', authenticateToken, [
  body('content').isLength({ min: 1, max: 1000 }),
  body('blogId').isUUID(),
  body('isPremium').optional().isBoolean()
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, blogId, isPremium = false } = req.body;

    // Check if blog exists
    const blog = await prisma.blog.findUnique({
      where: { id: blogId },
      select: { isPremium: true, title: true }
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    // Check premium access if blog or comment is premium
    if ((blog.isPremium || isPremium) && req.user!.tier !== 'PREMIUM') {
      return res.status(403).json({
        error: 'Premium subscription required for premium content'
      });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        blogId,
        authorId: req.user!.id,
        isPremium
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Comment created successfully',
      comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get comments for a blog (with premium filtering)
router.get('/blog/:blogId', async (req, res) => {
  try {
    const { blogId } = req.params;
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    let userTier = 'FREE';

    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { tier: true }
        });
        
        if (user) {
          userTier = user.tier;
        }
      } catch (error) {
        // Invalid token, user remains unauthenticated
      }
    }

    const comments = await prisma.comment.findMany({
      where: {
        blogId,
        OR: [
          { isPremium: false },
          { isPremium: userTier === 'PREMIUM' }
        ]
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // If user doesn't have premium access, filter premium comments
    const filteredComments = userTier === 'PREMIUM' 
      ? comments 
      : comments.filter(comment => !comment.isPremium);

    res.json({
      comments: filteredComments,
      userTier
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update comment (author only)
router.put('/:id', authenticateToken, [
  body('content').isLength({ min: 1, max: 1000 }),
  body('isPremium').optional().isBoolean()
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { content, isPremium } = req.body;

    const existingComment = await prisma.comment.findUnique({
      where: { id },
      include: {
        blog: {
          select: { isPremium: true }
        }
      }
    });

    if (!existingComment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (existingComment.authorId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to update this comment' });
    }

    // Check premium access if setting comment to premium
    if (isPremium && req.user!.tier !== 'PREMIUM') {
      return res.status(403).json({
        error: 'Premium subscription required for premium comments'
      });
    }

    const comment = await prisma.comment.update({
      where: { id },
      data: {
        content,
        ...(isPremium !== undefined && { isPremium })
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.json({
      message: 'Comment updated successfully',
      comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete comment (author or blog author)
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const comment = await prisma.comment.findUnique({
      where: { id },
      include: {
        blog: {
          select: { authorId: true }
        }
      }
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const isAuthor = comment.authorId === req.user!.id;
    const isBlogAuthor = comment.blog.authorId === req.user!.id;

    if (!isAuthor && !isBlogAuthor) {
      return res.status(403).json({ 
        error: 'Not authorized to delete this comment' 
      });
    }

    await prisma.comment.delete({
      where: { id }
    });

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
