import { useState, type ReactNode } from "react";
import { mockUser, type UserProfile } from "../data/MockProfile";
import { UserContext } from "./UserContext";

export default function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(mockUser);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}
