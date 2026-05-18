// Hybrid storage layer. Primary: localStorage (simulates JSON file + DB fallback).
// Designed so a future backend can replace the read/write fns transparently.

export type Role = "employee" | "manager" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // demo only — plaintext
  role: Role;
  managerId?: string;
  createdAt: string;
}

export type GoalStatus = "draft" | "submitted" | "approved" | "rejected";

export interface Goal {
  id: string;
  userId: string;
  title: string;
  target: string;
  weightage: number;
  uom: "Number" | "Percentage" | "Currency" | "Boolean";
  status: GoalStatus;
  progress: number; // 0-100
  managerNote?: string;
  createdAt: string;
}

export type CheckinStatus = "Not Started" | "On Track" | "Completed";

export interface Checkin {
  id: string;
  userId: string;
  goalId: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4";
  achievement: string;
  status: CheckinStatus;
  progress: number;
  managerFeedback?: string;
  createdAt: string;
}

export interface Cycle {
  id: string;
  name: string;
  goalSettingStart: string;
  goalSettingEnd: string;
  checkinWindow: { quarter: "Q1" | "Q2" | "Q3" | "Q4"; start: string; end: string }[];
}

const K = {
  users: "ontrack.users",
  goals: "ontrack.goals",
  checkins: "ontrack.checkins",
  cycles: "ontrack.cycles",
  session: "ontrack.session",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const db = {
  users: {
    all: () => read<User[]>(K.users, []),
    save: (u: User[]) => write(K.users, u),
    byEmail: (email: string) =>
      read<User[]>(K.users, []).find((x) => x.email.toLowerCase() === email.toLowerCase()),
    byId: (id: string) => read<User[]>(K.users, []).find((x) => x.id === id),
    upsert: (u: User) => {
      const list = read<User[]>(K.users, []);
      const i = list.findIndex((x) => x.id === u.id);
      if (i >= 0) list[i] = u;
      else list.push(u);
      write(K.users, list);
    },
    remove: (id: string) => write(K.users, read<User[]>(K.users, []).filter((u) => u.id !== id)),
  },
  goals: {
    all: () => read<Goal[]>(K.goals, []),
    byUser: (uid: string) => read<Goal[]>(K.goals, []).filter((g) => g.userId === uid),
    upsert: (g: Goal) => {
      const list = read<Goal[]>(K.goals, []);
      const i = list.findIndex((x) => x.id === g.id);
      if (i >= 0) list[i] = g;
      else list.push(g);
      write(K.goals, list);
    },
    remove: (id: string) => write(K.goals, read<Goal[]>(K.goals, []).filter((g) => g.id !== id)),
    save: (g: Goal[]) => write(K.goals, g),
  },
  checkins: {
    all: () => read<Checkin[]>(K.checkins, []),
    byUser: (uid: string) => read<Checkin[]>(K.checkins, []).filter((c) => c.userId === uid),
    upsert: (c: Checkin) => {
      const list = read<Checkin[]>(K.checkins, []);
      const i = list.findIndex((x) => x.id === c.id);
      if (i >= 0) list[i] = c;
      else list.push(c);
      write(K.checkins, list);
    },
  },
  cycles: {
    all: () => read<Cycle[]>(K.cycles, []),
    save: (c: Cycle[]) => write(K.cycles, c),
  },
  session: {
    get: () => read<{ userId: string } | null>(K.session, null),
    set: (s: { userId: string } | null) => write(K.session, s),
    clear: () => {
      if (typeof window !== "undefined") localStorage.removeItem(K.session);
    },
  },
};

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// Seed demo data
export function seedIfEmpty() {
  if (typeof window === "undefined") return;
  if (db.users.all().length > 0) return;
  const admin: User = { id: uid(), name: "Ada Admin", email: "admin@ontrack.io", password: "admin123", role: "admin", createdAt: new Date().toISOString() };
  const mgr: User = { id: uid(), name: "Marco Manager", email: "manager@ontrack.io", password: "manager123", role: "manager", createdAt: new Date().toISOString() };
  const emp: User = { id: uid(), name: "Eli Employee", email: "employee@ontrack.io", password: "employee123", role: "employee", managerId: mgr.id, createdAt: new Date().toISOString() };
  const emp2: User = { id: uid(), name: "Nora Novak", email: "nora@ontrack.io", password: "demo1234", role: "employee", managerId: mgr.id, createdAt: new Date().toISOString() };
  db.users.save([admin, mgr, emp, emp2]);

  const sampleGoals: Goal[] = [
    { id: uid(), userId: emp.id, title: "Ship Q1 platform redesign", target: "Launch v2", weightage: 30, uom: "Boolean", status: "approved", progress: 72, createdAt: new Date().toISOString() },
    { id: uid(), userId: emp.id, title: "Reduce support tickets", target: "-25%", weightage: 25, uom: "Percentage", status: "approved", progress: 54, createdAt: new Date().toISOString() },
    { id: uid(), userId: emp.id, title: "Mentor 2 juniors", target: "2", weightage: 20, uom: "Number", status: "submitted", progress: 40, createdAt: new Date().toISOString() },
    { id: uid(), userId: emp.id, title: "Internal tooling docs", target: "100%", weightage: 25, uom: "Percentage", status: "approved", progress: 88, createdAt: new Date().toISOString() },
    { id: uid(), userId: emp2.id, title: "Pipeline growth", target: "$120k", weightage: 50, uom: "Currency", status: "submitted", progress: 35, createdAt: new Date().toISOString() },
    { id: uid(), userId: emp2.id, title: "NPS improvement", target: "+12", weightage: 50, uom: "Number", status: "approved", progress: 60, createdAt: new Date().toISOString() },
  ];
  db.goals.save(sampleGoals);

  const checkins: Checkin[] = sampleGoals.slice(0, 4).map((g, i) => ({
    id: uid(), userId: g.userId, goalId: g.id,
    quarter: (["Q1","Q2","Q3","Q4"] as const)[i % 4],
    achievement: "Steady progress, on schedule.",
    status: g.progress > 80 ? "Completed" : g.progress > 30 ? "On Track" : "Not Started",
    progress: g.progress,
    createdAt: new Date().toISOString(),
  }));
  db.checkins.upsert(checkins[0]);
  checkins.forEach((c) => db.checkins.upsert(c));

  const cycle: Cycle = {
    id: uid(),
    name: "FY26 Performance Cycle",
    goalSettingStart: "2026-01-01",
    goalSettingEnd: "2026-02-15",
    checkinWindow: [
      { quarter: "Q1", start: "2026-03-15", end: "2026-04-15" },
      { quarter: "Q2", start: "2026-06-15", end: "2026-07-15" },
      { quarter: "Q3", start: "2026-09-15", end: "2026-10-15" },
      { quarter: "Q4", start: "2026-12-15", end: "2027-01-15" },
    ],
  };
  db.cycles.save([cycle]);
}
