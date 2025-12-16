import { dbQuery, dbRun } from './database';
import { Blog, BlogCreate, BlogResponse, BlogPreview } from '../models/Blog';

export const createBlog = async (blogData: BlogCreate, authorId: number): Promise<BlogResponse> => {
  const result = await dbRun(
    'INSERT INTO blogs (title, content, author_id, is_premium) VALUES (?, ?, ?, ?)',
    [blogData.title, blogData.content, authorId, blogData.is_premium]
  );

  const blog = await dbQuery(
    `SELECT b.*, u.name as author_name 
     FROM blogs b 
     JOIN users u ON b.author_id = u.id 
     WHERE b.id = ?`,
    [result.id]
  ) as any[];

  if (blog.length === 0) {
    throw new Error('Blog not found after creation');
  }

  const blogData_response = blog[0];
  return {
    id: blogData_response.id,
    title: blogData_response.title,
    content: blogData_response.content,
    is_premium: blogData_response.is_premium === 1,
    created_at: blogData_response.created_at,
    updated_at: blogData_response.updated_at,
    author: {
      id: blogData_response.author_id,
      name: blogData_response.author_name
    }
  };
};

export const getBlogById = async (id: number, userTier?: 'free' | 'premium'): Promise<BlogResponse | BlogPreview | null> => {
  const blogs = await dbQuery(
    `SELECT b.*, u.name as author_name 
     FROM blogs b 
     JOIN users u ON b.author_id = u.id 
     WHERE b.id = ?`,
    [id]
  ) as any[];

  if (blogs.length === 0) {
    return null;
  }

  const blogData = blogs[0];
  
  // If blog is premium and user is not premium, return preview
  if (blogData.is_premium === 1 && userTier !== 'premium') {
    const previewLength = 200;
    const preview = blogData.content.length > previewLength 
      ? blogData.content.substring(0, previewLength) + '... (Subscribe to read the full content)'
      : blogData.content;
    
    return {
      id: blogData.id,
      title: blogData.title,
      is_premium: blogData.is_premium === 1,
      created_at: blogData.created_at,
      updated_at: blogData.updated_at,
      author: {
        id: blogData.author_id,
        name: blogData.author_name
      },
      preview
    };
  }

  // Return full blog for premium users or non-premium blogs
  return {
    id: blogData.id,
    title: blogData.title,
    content: blogData.content,
    is_premium: blogData.is_premium === 1,
    created_at: blogData.created_at,
    updated_at: blogData.updated_at,
    author: {
      id: blogData.author_id,
      name: blogData.author_name
    }
  };
};

export const getBlogs = async (userTier?: 'free' | 'premium', limit: number = 10, offset: number = 0): Promise<(BlogResponse | BlogPreview)[]> => {
  let query = `
    SELECT b.*, u.name as author_name 
    FROM blogs b 
    JOIN users u ON b.author_id = u.id 
  `;
  
  const params: any[] = [];
  
  // If user is not premium, only show non-premium blogs or previews
  if (userTier !== 'premium') {
    query += ' WHERE b.is_premium = 0';
  }
  
  query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const blogs = await dbQuery(query, params) as any[];
  
  return blogs.map(blog => {
    const isPremiumContent = blog.is_premium === 1;
    const baseBlog = {
      id: blog.id,
      title: blog.title,
      is_premium: isPremiumContent,
      created_at: blog.created_at,
      updated_at: blog.updated_at,
      author: {
        id: blog.author_id,
        name: blog.author_name
      }
    };

    // If blog is premium and user is not premium, return preview
    if (isPremiumContent && userTier !== 'premium') {
      return {
        ...baseBlog,
        preview: blog.content.length > 200 ? blog.content.substring(0, 200) + '...' : blog.content
      };
    }

    // Return full content for premium users or non-premium blogs
    return {
      ...baseBlog,
      content: blog.content
    };
  });
};
