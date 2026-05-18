import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db, uid, type Checkin, type CheckinStatus } from "@/lib/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/employee/checkins")({ component: CheckinsPage });

const QUARTERS = ["Q1","Q2","Q3","Q4"] as const;
const STATUSES: CheckinStatus[] = ["Not Started", "On Track", "Completed"];

function CheckinsPage() {
  const { user } = useAuth();
  const goals = useMemo(() => db.goals.byUser(user!.id).filter((g) => g.status === "approved" || g.status === "submitted"), [user]);
  const [checkins, setCheckins] = useState<Checkin[]>(db.checkins.byUser(user!.id));
  const [quarter, setQuarter] = useState<typeof QUARTERS[number]>("Q2");

  const save = (goalId: string, patch: Partial<Checkin>) => {
    const existing = checkins.find((c) => c.goalId === goalId && c.quarter === quarter);
    const next: Checkin = existing
      ? { ...existing, ...patch }
      : { id: uid(), userId: user!.id, goalId, quarter, achievement: "", status: "Not Started", progress: 0, createdAt: new Date().toISOString(), ...patch };
    db.checkins.upsert(next);
    setCheckins([...db.checkins.byUser(user!.id)]);
    // sync goal progress
    if (typeof patch.progress === "number") {
      const g = db.goals.all().find((x) => x.id === goalId);
      if (g) db.goals.upsert({ ...g, progress: patch.progress });
    }
    toast.success("Check-in saved");
  };

  return (
    <>
      <PageHeader
        title="Quarterly check-ins"
        subtitle="Update achievements and status against approved goals."
        actions={
          <div className="flex gap-1 p-1 rounded-xl bg-surface-2">
            {QUARTERS.map((q) => (
              <button key={q} onClick={() => setQuarter(q)}
                className={`px-3 py-1.5 rounded-lg text-sm ${quarter === q ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"}`}>
                {q}
              </button>
            ))}
          </div>
        }
      />

      <div className="space-y-3">
        {goals.map((g) => {
          const c = checkins.find((x) => x.goalId === g.id && x.quarter === quarter);
          return (
            <div key={g.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{g.title}</div>
                  <div className="text-xs text-muted-foreground">Target {g.target} · {g.weightage}% · {g.uom}</div>
                </div>
                <div className="text-sm text-primary font-semibold">{c?.progress ?? g.progress}%</div>
              </div>
              <textarea
                defaultValue={c?.achievement || ""}
                placeholder="What did you achieve this quarter?"
                onBlur={(e) => save(g.id, { achievement: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-input/60 border border-border focus:border-primary outline-none mb-3 resize-none"
              />
              <div className="grid grid-cols-12 gap-3 items-center">
                <select
                  defaultValue={c?.status || "Not Started"}
                  onChange={(e) => save(g.id, { status: e.target.value as CheckinStatus })}
                  className="col-span-3 px-3 py-2 rounded-lg bg-input/60 border border-border outline-none"
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <div className="col-span-9 flex items-center gap-3">
                  <input type="range" min={0} max={100} defaultValue={c?.progress ?? g.progress}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      e.currentTarget.nextElementSibling!.textContent = `${v}%`;
                    }}
                    onMouseUp={(e) => save(g.id, { progress: Number((e.target as HTMLInputElement).value) })}
                    onTouchEnd={(e) => save(g.id, { progress: Number((e.target as HTMLInputElement).value) })}
                    className="flex-1 accent-[color:var(--primary)]"
                  />
                  <span className="text-sm w-12 text-right text-muted-foreground">{c?.progress ?? g.progress}%</span>
                </div>
              </div>
              {c?.managerFeedback && (
                <div className="mt-3 p-3 rounded-lg bg-primary/10 text-sm">
                  <span className="text-xs uppercase tracking-wider text-primary">Manager feedback</span>
                  <div className="mt-1">{c.managerFeedback}</div>
                </div>
              )}
            </div>
          );
        })}
        {!goals.length && (
          <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
            No approved goals to check in on yet.
          </div>
        )}
      </div>
    </>
  );
}
