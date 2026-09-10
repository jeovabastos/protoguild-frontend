export interface Post {
  id: string;
  parent_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
}