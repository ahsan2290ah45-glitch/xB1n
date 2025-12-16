export interface Blog {
  id?: number;
  title: string;
  content: string;
  author_id: number;
  is_premium: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BlogCreate extends Omit<Blog, 'id' | 'author_id' | 'created_at' | 'updated_at'> {}

export interface BlogResponse extends Omit<Blog, 'author_id'> {
  author: {
    id: number;
    name: string;
  };
}

export interface BlogPreview extends Omit<Blog, 'author_id' | 'content'> {
  preview: string;
  author: {
    id: number;
    name: string;
  };
}
