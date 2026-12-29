export type AuthProvider = "email" | "google";
export type ThemePreference = "light" | "dark";
export type ListIconKey = "list" | "briefcase" | "heart" | "cart" | "sun" | "book";

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  username: string | null;
  auth_provider: AuthProvider;
  theme_preference: ThemePreference;
  created_at: string;
  updated_at: string;
}

export interface TodoList {
  id: string;
  user_id: string;
  name: string;
  icon: ListIconKey | string;
  created_at: string;
  updated_at: string;
}

export interface TodoItem {
  id: string;
  list_id: string;
  user_id: string;
  text: string;
  is_done: boolean;
  created_at: string;
  updated_at: string;
}

export interface TodoListSummary extends TodoList {
  open_count: number;
  done_count: number;
  total_count: number;
}
