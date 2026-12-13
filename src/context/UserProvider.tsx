import { useCallback, useEffect, useState, type ReactNode } from "react";
import { userService, type UserProfile } from "../hooks/userService";
import { UserContext } from "./UserContext";

export default function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback((signal?: AbortSignal) => {
    userService
      .getCurrentUser(signal)
      .then((profile) => {
        setUserState(profile);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load profile");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadUser(controller.signal);
    return () => controller.abort();
  }, [loadUser]);

  const refetchUser = useCallback(() => {
    setLoading(true);
    setError(null);
    loadUser();
  }, [loadUser]);

  const setUser = useCallback((updated: UserProfile) => {
    setUserState(updated);
    userService
      .updateCurrentUser(updated)
      .then((saved) => setUserState(saved))
      .catch(() => {
        // Keep optimistic UI state on transient failure
      });
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, error, setUser, refetchUser }}>
      {children}
    </UserContext.Provider>
  );
}
