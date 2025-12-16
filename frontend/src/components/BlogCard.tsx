import React from 'react';
import { Link } from 'react-router-dom';
import { Blog } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface BlogCardProps {
  blog: Blog;
}

const BlogCard: React.FC<BlogCardProps> = ({ blog }) => {
  const { isPremium } = useAuth();

  const hasFullContent = !blog.is_premium || isPremium;
  const displayContent = hasFullContent ? blog.content : blog.preview;

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>
          <Link to={`/blog/${blog.id}`} style={styles.titleLink}>
            {blog.title}
          </Link>
        </h3>
        {blog.is_premium && (
          <span style={styles.premiumBadge}>Premium</span>
        )}
      </div>
      
      <div style={styles.meta}>
        <span>By {blog.author.name}</span>
        <span>{new Date(blog.created_at!).toLocaleDateString()}</span>
      </div>
      
      <p style={styles.content}>
        {displayContent}
        {!hasFullContent && (
          <span style={styles.previewNotice}> 
            <Link to="/upgrade" style={styles.upgradeLink}>
              Upgrade to read the full content
            </Link>
          </span>
        )}
      </p>
      
      <div style={styles.footer}>
        <Link to={`/blog/${blog.id}`} style={styles.readMore}>
          {hasFullContent ? 'Read More' : 'Read Preview'}
        </Link>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '1rem'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  title: {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: 'bold'
  },
  titleLink: {
    color: '#2c3e50',
    textDecoration: 'none'
  },
  premiumBadge: {
    backgroundColor: '#f39c12',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 'bold'
  },
  meta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.875rem',
    color: '#7f8c8d',
    marginBottom: '1rem'
  },
  content: {
    lineHeight: '1.6',
    color: '#34495e',
    marginBottom: '1rem'
  },
  previewNotice: {
    display: 'block',
    marginTop: '0.5rem',
    fontStyle: 'italic',
    color: '#e74c3c'
  },
  upgradeLink: {
    color: '#e74c3c',
    textDecoration: 'underline'
  },
  footer: {
    borderTop: '1px solid #ecf0f1',
    paddingTop: '0.75rem'
  },
  readMore: {
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: '500'
  }
};

export default BlogCard;
