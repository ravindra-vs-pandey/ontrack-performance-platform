import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db, type Goal } from "@/lib/storage";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

export const Route = createFileRoute("/manager/approvals")({ component: Approvals });

function Approvals() {
  const { user } = useAuth();
  const team = useMemo(() => db.users.all().filter((u) => u.managerId === user!.id), [user]);
  const [goals, setGoals] = useState<Goal[]>(
    db.goals.all().filter((g) => team.some((t) => t.id === g.userId))
  );

  const grouped = team.map((t) => ({
    user: t,
    goals: goals.filter((g) => g.userId === t.id),
  }));

  const decide = (id: string, status: "approved" | "rejected", note?: string) => {
    const g = goals.find((x) => x.id === id);
    if (!g) return;
    const next = { ...g, status, managerNote: note };
    db.goals.upsert(next);
    setGoals(goals.map((x) => (x.id === id ? next : x)));
    toast.success(`Goal ${status}`);
  };

  return (
    <>
      <PageHeader title="Goal approvals" subtitle="Review and approve submitted goals from your team." />
      <div className="space-y-6">
        {grouped.map(({ user: u, goals: gs }) => (
          <div key={u.id} className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-full grad-primary grid place-items-center text-primary-foreground font-bold">{u.name.charAt(0)}</div>
              <div>
                <div className="font-semibold">{u.name}</div>
                <div className="text-xs text-muted-foreground">{u.email} · {gs.length} goal{gs.length===1?"":"s"}</div>
              </div>
            </div>
            <div className="space-y-2">
              {gs.map((g) => (
                <div key={g.id} className="p-4 rounded-xl bg-surface-2/50 flex items-center gap-3">
                  <div className="flex-1">
                    <div className="font-medium">{g.title || <span className="text-muted-foreground italic">untitled</span>}</div>
                    <div className="text-xs text-muted-foreground">Target: {g.target} · {g.weightage}% · {g.uom}</div>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    g.status === "approved" ? "bg-emerald-500/15 text-emerald-400" :
                    g.status === "rejected" ? "bg-destructive/15 text-destructive" :
                    g.status === "submitted" ? "bg-primary/15 text-primary" :
                    "bg-muted text-muted-foreground"
                  }`}>{g.status}</span>
                  {g.status === "submitted" && (
                    <div className="flex gap-2">
                      <button onClick={() => decide(g.id, "approved")} className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30">
                        <Check className="size-4" />
                      </button>
                      <button onClick={() => decide(g.id, "rejected", "Please refine")} className="p-2 rounded-lg bg-destructive/20 text-destructive hover:bg-destructive/30">
                        <X className="size-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {!gs.length && <div className="text-sm text-muted-foreground">No goals submitted yet.</div>}
            </div>
          </div>
        ))}
        {!team.length && <div className="glass rounded-2xl p-12 text-center text-muted-foreground">No direct reports assigned.</div>}
      </div>
    </>
  );
}
