import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { BookOpen, Crown, MessageCircle, Plus, TrendingUp, Calendar, User } from 'lucide-react';
import { Blog, Comment } from '@/types';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const fetchUserBlogs = async () => {
      try {
        const response = await apiClient.get<{ blogs: Blog[]; userTier: string; isAuthenticated: boolean }>('/api/blogs');
        // Filter to show user's blogs and some general blogs
        const userBlogs = response.blogs.filter(blog => 
          blog.author.id === user?.id || 
          blog.author.username === user?.username ||
          !blog.isPremium || user?.tier === 'PREMIUM'
        ).slice(0, 6);
        setBlogs(userBlogs);
      } catch (error: any) {
        toast.error('Failed to load blogs');
        console.error('Error fetching blogs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserBlogs();
  }, [user, isAuthenticated, router]);

  if (!user) {
    return null;
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const premiumBlogs = blogs.filter(blog => blog.isPremium).length;
  const totalComments = blogs.reduce((sum, blog) => sum + (blog._count?.comments || 0), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner w-8 h-8"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user.username}!
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your content and explore premium features
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Premium Status Badge */}
              {user.tier === 'PREMIUM' ? (
                <div className="flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-lg">
                  <Crown className="h-5 w-5" />
                  <span className="font-medium">Premium Member</span>
                </div>
              ) : (
                <Link
                  href="/subscription"
                  className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Crown className="h-5 w-5" />
                  <span className="font-medium">Upgrade to Premium</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-lg p-3">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Blogs</p>
                <p className="text-2xl font-semibold text-gray-900">{blogs.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-lg p-3">
                <Crown className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Premium Blogs</p>
                <p className="text-2xl font-semibold text-gray-900">{premiumBlogs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-lg p-3">
                <MessageCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Comments</p>
                <p className="text-2xl font-semibold text-gray-900">{totalComments}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 rounded-lg p-3">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Your Tier</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {user.tier === 'PREMIUM' ? (
                    <span className="text-yellow-600">Premium</span>
                  ) : (
                    <span className="text-gray-600">Free</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="flex items-center justify-center space-x-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-3 rounded-lg transition-colors">
              <Plus className="h-5 w-5" />
              <span>Create Blog</span>
            </button>
            <Link
              href="/subscription"
              className="flex items-center justify-center space-x-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 px-4 py-3 rounded-lg transition-colors"
            >
              <Crown className="h-5 w-5" />
              <span>Upgrade Premium</span>
            </Link>
            <button className="flex items-center justify-center space-x-2 bg-green-50 hover:bg-green-100 text-green-700 px-4 py-3 rounded-lg transition-colors">
              <MessageCircle className="h-5 w-5" />
              <span>View Comments</span>
            </button>
            <button className="flex items-center justify-center space-x-2 bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-3 rounded-lg transition-colors">
              <User className="h-5 w-5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>

        {/* Recent Blogs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Content</h2>
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all →
            </Link>
          </div>

          {blogs.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No blogs found</p>
              <button className="btn btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Blog
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <div key={blog.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    {blog.isPremium && (
                      <div className="flex items-center space-x-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                        <Crown className="h-3 w-3" />
                        <span>Premium</span>
                      </div>
                    )}
                    <span className="text-xs text-gray-500">
                      {formatDate(blog.createdAt)}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {blog.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    by {blog.author.username}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <MessageCircle className="h-3 w-3" />
                      <span>{blog._count?.comments || 0} comments</span>
                    </div>
                    <Link
                      href={`/blog/${blog.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Premium Feature Callout */}
        {user.tier !== 'PREMIUM' && (
          <div className="mt-8 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Crown className="h-8 w-8 text-yellow-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Unlock Premium Features
                  </h3>
                  <p className="text-gray-600">
                    Get access to exclusive content, premium comments, and more features.
                  </p>
                </div>
              </div>
              <Link
                href="/subscription"
                className="btn btn-premium"
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
