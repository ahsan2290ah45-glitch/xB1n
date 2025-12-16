import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma';
import { AuthRequest, authenticateToken, requirePremium } from '../middleware/auth';

const router = express.Router();

// Get all blogs (with premium content filtering)
router.get('/', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    let userTier = 'FREE';
    let isAuthenticated = false;

    if (token) {
      try {
        // Verify token and get user tier
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { tier: true }
        });
        
        if (user) {
          userTier = user.tier;
          isAuthenticated = true;
        }
      } catch (error) {
        // Invalid token, user remains unauthenticated
      }
    }

    const blogs = await prisma.blog.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Filter content based on user tier
    const filteredBlogs = blogs.map(blog => {
      if (blog.isPremium && userTier !== 'PREMIUM') {
        // Non-premium users see preview content
        return {
          ...blog,
          content: blog.preview || 'This is premium content. Subscribe to read the full article!',
          isLocked: true,
          contentPreview: true
        };
      }
      return {
        ...blog,
        isLocked: false,
        contentPreview: false
      };
    });

    res.json({
      blogs: filteredBlogs,
      userTier,
      isAuthenticated
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single blog with premium access control
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    let userTier = 'FREE';
    let isAuthenticated = false;
    let userId = null;

    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { tier: true, id: true }
        });
        
        if (user) {
          userTier = user.tier;
          isAuthenticated = true;
          userId = user.id;
        }
      } catch (error) {
        // Invalid token, user remains unauthenticated
      }
    }

    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        },
        comments: {
          where: {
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
        },
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    // Check premium access
    if (blog.isPremium && userTier !== 'PREMIUM') {
      return res.status(403).json({
        error: 'Premium subscription required',
        blog: {
          id: blog.id,
          title: blog.title,
          author: blog.author,
          preview: blog.preview,
          isPremium: blog.isPremium,
          createdAt: blog.createdAt,
          _count: blog._count
        },
        requiresPremium: true
      });
    }

    res.json({
      blog,
      userTier,
      isAuthenticated
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create blog (any authenticated user)
router.post('/', authenticateToken, [
  body('title').isLength({ min: 1, max: 200 }),
  body('content').isLength({ min: 10 }),
  body('isPremium').optional().isBoolean(),
  body('preview').optional().isLength({ max: 500 })
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content, isPremium = false, preview } = req.body;

    // If it's premium content and no preview provided, generate one
    let finalPreview = preview;
    if (isPremium && !preview) {
      finalPreview = content.substring(0, 200) + '...';
    }

    const blog = await prisma.blog.create({
      data: {
        title,
        content,
        isPremium,
        preview: finalPreview,
        authorId: req.user!.id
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
      message: 'Blog created successfully',
      blog
    });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update blog (author only)
router.put('/:id', authenticateToken, [
  body('title').optional().isLength({ min: 1, max: 200 }),
  body('content').optional().isLength({ min: 10 }),
  body('isPremium').optional().isBoolean(),
  body('preview').optional().isLength({ max: 500 })
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { title, content, isPremium, preview } = req.body;

    // Check if blog exists and user is the author
    const existingBlog = await prisma.blog.findUnique({
      where: { id },
      select: { authorId: true, isPremium: true }
    });

    if (!existingBlog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    if (existingBlog.authorId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to update this blog' });
    }

    // Generate preview if needed
    let finalPreview = preview;
    if (isPremium && !preview && content) {
      finalPreview = content.substring(0, 200) + '...';
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(isPremium !== undefined && { isPremium }),
        ...(finalPreview !== undefined && { preview: finalPreview })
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
      message: 'Blog updated successfully',
      blog
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete blog (author only)
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingBlog = await prisma.blog.findUnique({
      where: { id },
      select: { authorId: true }
    });

    if (!existingBlog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    if (existingBlog.authorId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to delete this blog' });
    }

    await prisma.blog.delete({
      where: { id }
    });

    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
