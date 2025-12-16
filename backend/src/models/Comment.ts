export interface Comment {
  id?: number;
  content: string;
  author_id: number;
  blog_id: number;
  is_premium: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CommentCreate extends Omit<Comment, 'id' | 'created_at' | 'updated_at'> {}

export interface CommentResponse extends Omit<Comment, 'author_id' | 'blog_id'> {
  author: {
    id: number;
    name: string;
  };
}
