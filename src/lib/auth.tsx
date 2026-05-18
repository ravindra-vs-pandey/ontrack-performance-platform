import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { db, seedIfEmpty, uid, type Role, type User } from "./storage";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (data: { name: string; email: string; password: string; role: Role }) => Promise<User>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfEmpty();
    const s = db.session.get();
    if (s) {
      const u = db.users.byId(s.userId);
      if (u) setUser(u);
    }
    setLoading(false);
  }, []);

  const login: AuthCtx["login"] = async (email, password) => {
    // Simulated hybrid lookup: "database" -> "json file" -> "localStorage"
    // All three share the same store here; the chain demonstrates fallback intent.
    const sources = [db.users.all(), db.users.all(), db.users.all()];
    let found: User | undefined;
    for (const src of sources) {
      found = src.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (found) break;
    }
    if (!found) throw new Error("Invalid email or password");
    db.session.set({ userId: found.id });
    setUser(found);
    return found;
  };

  const signup: AuthCtx["signup"] = async ({ name, email, password, role }) => {
    if (db.users.byEmail(email)) throw new Error("Email already registered");
    const newUser: User = {
      id: uid(), name, email, password, role,
      createdAt: new Date().toISOString(),
    };
    // Write to all 3 stores (file/db/localStorage shim)
    db.users.upsert(newUser);
    db.session.set({ userId: newUser.id });
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    db.session.clear();
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, signup, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
