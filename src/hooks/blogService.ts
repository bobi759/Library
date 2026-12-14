import { requestJson } from "./api";
import type { Book } from "./bookService";

export type Curator = {
  id: string;
  name: string;
  role: string;
  bio: string;
};

export type BlogPostSummary = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  publishedAt: string;
  curator: Curator;
  bookCount: number;
  previewBooks: Pick<Book, "id" | "title" | "author" | "coverUrl">[];
};

export type BlogPick = {
  book: Book;
  comment: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  publishedAt: string;
  curator: Curator;
  /** Numbered list (e.g. a top 10) when true */
  ranked: boolean;
  intro: string[];
  picks: BlogPick[];
  closing?: string;
};

export const blogService = {
  getAll(signal?: AbortSignal): Promise<BlogPostSummary[]> {
    return requestJson<BlogPostSummary[]>("/api/posts", { signal });
  },

  getBySlug(slug: string, signal?: AbortSignal): Promise<BlogPost> {
    return requestJson<BlogPost>(`/api/posts/${encodeURIComponent(slug)}`, { signal });
  },
};
