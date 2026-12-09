export interface UserProfile {
  name: string;
  username: string;
  avatar: string;
  bio: string;
  joined: string;
  favoriteGenres: string[];
  readingGoal: number;
}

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

export const userService = {
  async getCurrentUser(signal?: AbortSignal): Promise<UserProfile> {
    // Simulates an async request while returning your mockUser
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        return reject(new DOMException("Aborted", "AbortError"));
      }
      resolve(mockUser);
    });
  },
};