import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db, uid, type Goal } from "@/lib/storage";
import { toast } from "sonner";
import { Plus, Trash2, Lock, Send } from "lucide-react";

export const Route = createFileRoute("/employee/goals")({ component: GoalsPage });

const UOMS: Goal["uom"][] = ["Number", "Percentage", "Currency", "Boolean"];

function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>(db.goals.byUser(user!.id));

  const total = goals.reduce((s, g) => s + (Number(g.weightage) || 0), 0);
  const anySubmitted = goals.some((g) => g.status !== "draft");

  const update = (id: string, patch: Partial<Goal>) => {
    const next = goals.map((g) => (g.id === id ? { ...g, ...patch } : g));
    setGoals(next);
    const all = db.goals.all().filter((g) => g.userId !== user!.id).concat(next);
    db.goals.save(all);
  };

  const add = () => {
    if (goals.length >= 8) return toast.error("Maximum 8 goals per cycle");
    const g: Goal = {
      id: uid(), userId: user!.id,
      title: "", target: "", weightage: 10, uom: "Number",
      status: "draft", progress: 0,
      createdAt: new Date().toISOString(),
    };
    setGoals([...goals, g]);
    db.goals.upsert(g);
  };

  const remove = (id: string) => {
    const g = goals.find((x) => x.id === id);
    if (g?.status !== "draft") return toast.error("Can't delete a submitted goal");
    setGoals(goals.filter((x) => x.id !== id));
    db.goals.remove(id);
  };

  const submit = () => {
    if (goals.length === 0) return toast.error("Add at least one goal");
    if (goals.some((g) => !g.title.trim() || !g.target.trim())) return toast.error("Fill in title and target for every goal");
    if (goals.some((g) => g.weightage < 10)) return toast.error("Each goal must have at least 10% weightage");
    if (total !== 100) return toast.error(`Weightages must sum to 100% (currently ${total}%)`);
    const next = goals.map((g) => ({ ...g, status: "submitted" as const }));
    setGoals(next);
    const all = db.goals.all().filter((g) => g.userId !== user!.id).concat(next);
    db.goals.save(all);
    toast.success("Goals submitted for approval");
  };

  return (
    <>
      <PageHeader
        title="Goals"
        subtitle={`${goals.length}/8 goals · weight total ${total}%`}
        actions={
          <>
            <button onClick={add} disabled={anySubmitted || goals.length >= 8}
              className="px-4 py-2 rounded-lg glass hover:ring-glow inline-flex items-center gap-2 text-sm disabled:opacity-40">
              <Plus className="size-4" /> Add goal
            </button>
            <button onClick={submit} disabled={anySubmitted}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium ring-glow inline-flex items-center gap-2 text-sm disabled:opacity-40">
              <Send className="size-4" /> Submit
            </button>
          </>
        }
      />

      <div className={`mb-6 p-4 rounded-xl glass flex items-center justify-between ${total === 100 ? "ring-glow" : ""}`}>
        <div className="text-sm">
          <span className="text-muted-foreground">Total weightage</span>
          <span className={`ml-2 font-semibold ${total === 100 ? "text-primary glow-text" : "text-destructive"}`}>{total}%</span>
        </div>
        <div className="h-2 rounded-full bg-surface-2 w-1/2 overflow-hidden">
          <div className="h-full grad-primary transition-all" style={{ width: `${Math.min(100, total)}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        {goals.map((g) => {
          const locked = g.status !== "draft";
          return (
            <div key={g.id} className="glass rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <div className="flex-1 grid grid-cols-12 gap-3">
                  <input
                    disabled={locked}
                    value={g.title}
                    onChange={(e) => update(g.id, { title: e.target.value })}
                    placeholder="Goal title"
                    className="col-span-5 px-3 py-2 rounded-lg bg-input/60 border border-border outline-none focus:border-primary disabled:opacity-70"
                  />
                  <input
                    disabled={locked}
                    value={g.target}
                    onChange={(e) => update(g.id, { target: e.target.value })}
                    placeholder="Target"
                    className="col-span-3 px-3 py-2 rounded-lg bg-input/60 border border-border outline-none focus:border-primary disabled:opacity-70"
                  />
                  <input
                    disabled={locked}
                    type="number" min={10} max={100}
                    value={g.weightage}
                    onChange={(e) => update(g.id, { weightage: Math.max(0, Math.min(100, Number(e.target.value))) })}
                    className="col-span-2 px-3 py-2 rounded-lg bg-input/60 border border-border outline-none focus:border-primary disabled:opacity-70"
                  />
                  <select
                    disabled={locked}
                    value={g.uom}
                    onChange={(e) => update(g.id, { uom: e.target.value as Goal["uom"] })}
                    className="col-span-2 px-3 py-2 rounded-lg bg-input/60 border border-border outline-none focus:border-primary disabled:opacity-70"
                  >
                    {UOMS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  <div className="col-span-12">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>Progress · {g.progress}%</span>
                      <StatusPill s={g.status} />
                    </div>
                    <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                      <div className="h-full grad-primary transition-all" style={{ width: `${g.progress}%` }} />
                    </div>
                  </div>
                </div>
                <button onClick={() => remove(g.id)} className="p-2 rounded-lg hover:bg-surface-2 text-muted-foreground hover:text-destructive" disabled={locked}>
                  {locked ? <Lock className="size-4" /> : <Trash2 className="size-4" />}
                </button>
              </div>
            </div>
          );
        })}
        {!goals.length && (
          <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
            No goals yet. Click <strong className="text-foreground">Add goal</strong> to start.
          </div>
        )}
      </div>
    </>
  );
}

function StatusPill({ s }: { s: Goal["status"] }) {
  const map: Record<Goal["status"], string> = {
    draft: "bg-muted text-muted-foreground",
    submitted: "bg-primary/15 text-primary",
    approved: "bg-emerald-500/15 text-emerald-400",
    rejected: "bg-destructive/15 text-destructive",
  };
  return <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider ${map[s]}`}>{s}</span>;
}
