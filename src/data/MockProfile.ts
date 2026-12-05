// Temporary mock data until the profile is loaded from a backend.

export type Shelf = "reading" | "read" | "want";

export type Book = {
  id: number;
  title: string;
  author: string;
  cover: string;
  shelf: Shelf;
  pages: number;
  currentPage?: number;
  finishedAt?: string; 
  rating?: number;
};

export type UserProfile = {
  name: string;
  username: string;
  avatar: string;
  bio: string;
  joined: string;
  favoriteGenres: string[];
  readingGoal: number;
};

export const mockUser: UserProfile = {
  name: "Jane Reader",
  username: "janereads",
  avatar:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
  bio: "Fantasy and classics lover. Always reading two books at once.",
  joined: "March 2025",
  favoriteGenres: ["Fantasy", "Classics", "Mystery"],
  readingGoal: 12,
};

export const mockBooks: Book[] = [
  {
    id: 1,
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    cover: "https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg",
    shelf: "reading",
    pages: 310,
    currentPage: 198,
  },
  {
    id: 2,
    title: "Dune",
    author: "Frank Herbert",
    cover: "https://covers.openlibrary.org/b/isbn/9780441172719-M.jpg",
    shelf: "reading",
    pages: 412,
    currentPage: 91,
  },
  {
    id: 3,
    title: "Pride and Prejudice",
    author: "Jane Austen",
    cover: "https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg",
    shelf: "read",
    pages: 432,
    finishedAt: "2026-02-14",
    rating: 5,
  },
  {
    id: 4,
    title: "1984",
    author: "George Orwell",
    cover: "https://covers.openlibrary.org/b/isbn/9780451524935-M.jpg",
    shelf: "read",
    pages: 328,
    finishedAt: "2026-06-03",
    rating: 4,
  },
  {
    id: 5,
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    cover: "https://covers.openlibrary.org/b/isbn/9780756404741-M.jpg",
    shelf: "read",
    pages: 662,
    finishedAt: "2026-10-21",
    rating: 4,
  },
  {
    id: 8,
    title: "The Hound of the Baskervilles",
    author: "Arthur Conan Doyle",
    cover: "https://covers.openlibrary.org/b/isbn/9780140437867-M.jpg",
    shelf: "read",
    pages: 256,
    finishedAt: "2025-11-30",
    rating: 3,
  },
  {
    id: 6,
    title: "Brave New World",
    author: "Aldous Huxley",
    cover: "https://covers.openlibrary.org/b/isbn/9780060850524-M.jpg",
    shelf: "want",
    pages: 288,
  },
  {
    id: 7,
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    cover: "https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg",
    shelf: "want",
    pages: 180,
  },
];
