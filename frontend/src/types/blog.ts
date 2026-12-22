export interface Author {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  display_name: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  is_staff: boolean;
  post_count: number;
  date_joined: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  summary: string;
  category: string;
  author: Author | null;
  is_owner: boolean;
  word_count: number;
  reading_time: number;
  created_at: string;
  updated_at: string;
}

export interface PostPayload {
  title: string;
  content: string;
  category: string;
}

export interface CategoryItem {
  name: string;
  count: number;
}

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PostQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  ordering?: string;
  mine?: boolean;
}

export interface RegisterPayload {
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  password: string;
  password_confirm: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}
