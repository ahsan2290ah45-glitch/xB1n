import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, Crown, Lock, MessageCircle, Eye } from 'lucide-react';
import { Blog } from '@/types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await apiClient.get<{ blogs: Blog[]; userTier: string; isAuthenticated: boolean }>('/api/blogs');
        setBlogs(response.blogs);
      } catch (error: any) {
        toast.error('Failed to load blogs');
        console.error('Error fetching blogs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Welcome to <span className="text-yellow-300">PremiumBlog</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Discover premium content, exclusive insights, and join a community of writers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link href="/register" className="btn btn-premium px-8 py-3 text-lg">
                    Get Started Free
                  </Link>
                  <Link href="/login" className="btn bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg">
                    Sign In
                  </Link>
                </>
              ) : (
                <Link href="/dashboard" className="btn bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg">
                  Go to Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose PremiumBlog?
            </h2>
            <p className="text-lg text-gray-600">
              Join thousands of readers enjoying exclusive content and features.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Premium Content</h3>
              <p className="text-gray-600">
                Access exclusive articles, in-depth tutorials, and premium insights from industry experts.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Premium Comments</h3>
              <p className="text-gray-600">
                Join exclusive discussions in premium comments sections with fellow subscribers.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Eye className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Early Access</h3>
              <p className="text-gray-600">
                Get early access to new content, features, and platform updates.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Blogs Section */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Latest Articles</h2>
            {user && user.tier !== 'PREMIUM' && (
              <Link 
                href="/subscription" 
                className="btn btn-premium"
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Premium
              </Link>
            )}
          </div>

          {blogs.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg text-gray-600">No articles yet. Be the first to write one!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <div 
                  key={blog.id} 
                  className={`blog-card group ${blog.isLocked ? 'blog-premium-lock' : ''}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {blog.isPremium && (
                        <div className="premium-badge">
                          <Crown className="h-3 w-3 mr-1" />
                          Premium
                        </div>
                      )}
                      {blog.contentPreview && (
                        <div className="free-badge">
                          <Eye className="h-3 w-3 mr-1" />
                          Preview
                        </div>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(blog.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                    {blog.title}
                  </h3>

                  <p className="text-gray-600 text-sm mb-4">
                    by <span className="font-medium">{blog.author.username}</span>
                  </p>

                  <div className={`text-sm text-gray-700 mb-4 ${blog.contentPreview ? 'premium-content-preview' : ''}`}>
                    {blog.content}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <MessageCircle className="h-4 w-4" />
                      <span>{blog._count?.comments || 0} comments</span>
                    </div>

                    {blog.isLocked ? (
                      <div className="flex items-center space-x-1 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                        <Lock className="h-3 w-3" />
                        <span>Premium</span>
                      </div>
                    ) : (
                      <Link
                        href={`/blog/${blog.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Read more →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {blogs.some(blog => blog.isLocked) && (
            <div className="mt-12 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-6 text-center">
              <Crown className="h-8 w-8 text-yellow-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Unlock Premium Content
              </h3>
              <p className="text-gray-600 mb-4">
                Subscribe to access full premium articles, exclusive comments, and more features.
              </p>
              {user ? (
                user.tier !== 'PREMIUM' && (
                  <Link href="/subscription" className="btn btn-premium">
                    Upgrade to Premium
                  </Link>
                )
              ) : (
                <Link href="/register" className="btn btn-premium">
                  Join Premium
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
