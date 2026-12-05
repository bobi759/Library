import { useState, useEffect, useCallback } from 'react';
import { bookService, type Book } from './bookService';

interface UseBooksResult {
  books: Book[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useBooks(): UseBooksResult {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadBooks = useCallback(async (signal?: AbortSignal): Promise<void> => {
    setLoading(true);
    setError(null);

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

  useEffect(() => {
    const controller = new AbortController();
    loadBooks(controller.signal);

    return () => controller.abort();
  }, [loadBooks]);

  return {
    books,
    loading,
    error,
    refetch: () => loadBooks(),
  };
}