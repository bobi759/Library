import type { Book as ProfileBook, UserProfile } from "../data/MockProfile";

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
    throw new Error(`Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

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
};
