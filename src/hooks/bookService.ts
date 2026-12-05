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

const BOOKS_URL = 'https://6b142dcffcefbeb981f4506b.mockapi.io/api/v1/book/books';

export const bookService = {
  async getAll(signal?: AbortSignal): Promise<Book[]> {
    const response = await fetch(BOOKS_URL, { signal });

    if (!response.ok) {
      throw new Error(`Failed to fetch books (${response.status})`);
    }

    return response.json() as Promise<Book[]>;
  },
};