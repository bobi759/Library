import { requestJson } from "./api";

export type Shelf = "reading" | "read" | "want";

export type ProfileBook = {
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

export const userService = {
  getCurrentUser(signal?: AbortSignal): Promise<UserProfile> {
    return requestJson<UserProfile>("/api/profile", { signal });
  },

  updateCurrentUser(user: UserProfile): Promise<UserProfile> {
    return requestJson<UserProfile>("/api/profile", {
      method: "PUT",
      body: JSON.stringify(user),
    });
  },

  getProfileBooks(signal?: AbortSignal): Promise<ProfileBook[]> {
    return requestJson<ProfileBook[]>("/api/profile/books", { signal });
  },

  rateProfileBook(id: number, rating: number | undefined): Promise<ProfileBook> {
    return requestJson<ProfileBook>(`/api/profile/books/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ rating: rating ?? null }),
    });
  },

  updateCurrentPage(id: number, currentPage: number): Promise<ProfileBook> {
    return requestJson<ProfileBook>(`/api/profile/books/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ currentPage }),
    });
  },
};
