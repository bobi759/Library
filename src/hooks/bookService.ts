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

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Ignore non-JSON error payloads
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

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

  update(id: string, patch: Partial<NewBookInput>): Promise<Book> {
    return requestJson<Book>(`/api/books/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  remove(id: string): Promise<{ deleted: boolean; id: string }> {
    return requestJson<{ deleted: boolean; id: string }>(
      `/api/books/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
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
