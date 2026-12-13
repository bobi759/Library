import { requestJson } from "./api";

export interface Book {
  id: string;
  title: string;
  author: string;
  genre?: string;
  publishedYear?: number;
  pages?: number;
  rating?: number;
  inStock?: boolean;
  coverUrl?: string;
  description?: string;
}

export type NewBookInput = Omit<Book, "id">;

export const bookService = {
  getAll(signal?: AbortSignal): Promise<Book[]> {
    return requestJson<Book[]>("/api/books", { signal });
  },

  create(book: NewBookInput): Promise<Book> {
    return requestJson<Book>("/api/books", {
      method: "POST",
      body: JSON.stringify(book),
    });
  },

  async getSavedIds(signal?: AbortSignal): Promise<string[]> {
    const data = await requestJson<{ savedIds: string[] }>("/api/saved", { signal });
    return data.savedIds;
  },

  toggleSaved(id: string): Promise<{ saved: boolean; savedIds: string[] }> {
    return requestJson<{ saved: boolean; savedIds: string[] }>(
      `/api/saved/${encodeURIComponent(id)}/toggle`,
      { method: "POST" },
    );
  },
};
