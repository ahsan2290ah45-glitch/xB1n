import React, { useState, useEffect } from 'react';
import { Blog } from '../types';
import { apiService } from '../services/api';
import BlogCard from '../components/BlogCard';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isPremium } = useAuth();

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await apiService.getBlogs();
      setBlogs(response.blogs);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading blogs...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>{error}</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Premium Blog Platform</h1>
        <p>Discover amazing content from our community</p>
      </div>

      {blogs.length === 0 ? (
        <div style={styles.empty}>
          <h3>No blogs yet</h3>
          <p>Be the first to create a blog post!</p>
        </div>
      ) : (
        <div style={styles.blogs}>
          {blogs.map(blog => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}

      {!isPremium && blogs.length > 0 && (
        <div style={styles.upgradePrompt}>
          <div style={styles.promptContent}>
            <h3>🔓 Want to access premium content?</h3>
            <p>Upgrade to premium to read full articles and access exclusive content!</p>
            <a href="/upgrade" style={styles.upgradeButton}>
              Upgrade to Premium
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem 1rem'
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '3rem'
  },
  loading: {
    textAlign: 'center' as const,
    padding: '2rem',
    fontSize: '1.1rem'
  },
  error: {
    backgroundColor: '#fee',
    color: '#c53030',
    padding: '1rem',
    borderRadius: '4px',
    textAlign: 'center' as const
  },
  empty: {
    textAlign: 'center' as const,
    padding: '3rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  blogs: {
    marginBottom: '2rem'
  },
  upgradePrompt: {
    backgroundColor: '#fff3cd',
    border: '1px solid #ffeaa7',
    borderRadius: '8px',
    padding: '2rem',
    textAlign: 'center' as const
  },
  promptContent: {
    maxWidth: '400px',
    margin: '0 auto'
  },
  upgradeButton: {
    display: 'inline-block',
    backgroundColor: '#e74c3c',
    color: 'white',
    textDecoration: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    fontWeight: '500',
    marginTop: '1rem'
  }
};

export default Home;
