import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { requirePremium } from '../middleware/premium';
import { createBlog, getBlogById, getBlogs } from '../services/blog';
import { dbQuery } from '../services/database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const router = Router();

// Get all blogs
router.get('/', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    let userTier: 'free' | 'premium' | undefined;
    
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET) as any;
          userTier = decoded.tier;
        } catch (error) {
          // Invalid token, treat as unauthenticated
          userTier = undefined;
        }
      }
    }

    const blogs = await getBlogs(userTier);
    res.json({ blogs });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single blog
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const blogId = parseInt(req.params.id);
    if (isNaN(blogId)) {
      return res.status(400).json({ error: 'Invalid blog ID' });
    }

    const authHeader = req.headers.authorization;
    let userTier: 'free' | 'premium' | undefined;
    let userId: number | undefined;
    
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      if (token) {
        try {
          const decoded = jwt.verify(token, JWT_SECRET) as any;
          userTier = decoded.tier;
          userId = decoded.id;
        } catch (error) {
          // Invalid token, treat as unauthenticated
          userTier = undefined;
        }
      }
    }

    const blog = await getBlogById(blogId, userTier);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json({ blog });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create blog (authenticated users)
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { title, content, is_premium } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const blog = await createBlog(
      { title, content, is_premium: Boolean(is_premium) },
      req.user!.id
    );

    res.status(201).json({ blog });
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get premium content (premium users only)
router.get('/premium/:id', authenticateToken, requirePremium, async (req: AuthRequest, res: Response) => {
  try {
    const blogId = parseInt(req.params.id);
    if (isNaN(blogId)) {
      return res.status(400).json({ error: 'Invalid blog ID' });
    }

    const blog = await getBlogById(blogId, 'premium');
    if (!blog || !('content' in blog)) {
      return res.status(404).json({ error: 'Premium blog not found' });
    }

    res.json({ blog });
  } catch (error) {
    console.error('Get premium blog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
