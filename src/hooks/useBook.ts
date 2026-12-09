import { useState, useEffect, useCallback } from 'react';
import { bookService, type Book, type NewBookInput } from './bookService';

interface UseBooksResult {
  books: Book[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createBook: (input: NewBookInput) => Promise<Book>;
}

export function useBooks(): UseBooksResult {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooks = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      const data = await bookService.getAll(signal);
      setBooks(data);
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
      } else if (!(err instanceof Error)) {
        setError('An unexpected error occurred');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  const refetch = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    await fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    const controller = new AbortController();
    bookService
      .getAll(controller.signal)
      .then((data) => {
        setBooks(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const createBook = useCallback(async (input: NewBookInput): Promise<Book> => {
    const created = await bookService.create(input);
    setBooks((prev) => [created, ...prev]);
    return created;
  }, []);

  return {
    books,
    loading,
    error,
    refetch,
    createBook,
  };
}
