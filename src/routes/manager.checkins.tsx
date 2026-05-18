import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db, type Checkin } from "@/lib/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/manager/checkins")({ component: TeamCheckins });

function TeamCheckins() {
  const { user } = useAuth();
  const team = useMemo(() => db.users.all().filter((u) => u.managerId === user!.id), [user]);
  const [checkins, setCheckins] = useState<Checkin[]>(
    db.checkins.all().filter((c) => team.some((t) => t.id === c.userId))
  );

  const saveFeedback = (c: Checkin, fb: string) => {
    const next = { ...c, managerFeedback: fb };
    db.checkins.upsert(next);
    setCheckins(checkins.map((x) => (x.id === c.id ? next : x)));
    toast.success("Feedback saved");
  };

  return (
    <>
      <PageHeader title="Team check-ins" subtitle="Monitor updates and leave feedback." />
      <div className="space-y-3">
        {checkins.map((c) => {
          const u = team.find((t) => t.id === c.userId);
          const g = db.goals.all().find((x) => x.id === c.goalId);
          return (
            <div key={c.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold">{u?.name} · <span className="text-primary">{g?.title}</span></div>
                  <div className="text-xs text-muted-foreground">{c.quarter} · {c.status} · {c.progress}%</div>
                </div>
              </div>
              <div className="text-sm p-3 rounded-lg bg-surface-2/50 mb-3">{c.achievement || <em className="text-muted-foreground">No achievement entered.</em>}</div>
              <textarea
                defaultValue={c.managerFeedback || ""}
                placeholder="Leave feedback…"
                onBlur={(e) => saveFeedback(c, e.target.value)}
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-input/60 border border-border focus:border-primary outline-none resize-none"
              />
            </div>
          );
        })}
        {!checkins.length && <div className="glass rounded-2xl p-12 text-center text-muted-foreground">No check-ins from your team yet.</div>}
      </div>
    </>
  );
}
