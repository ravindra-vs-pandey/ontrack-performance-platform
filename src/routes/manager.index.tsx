import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, StatCard } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/storage";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export const Route = createFileRoute("/manager/")({ component: ManagerDash });

function ManagerDash() {
  const { user } = useAuth();
  const team = useMemo(() => db.users.all().filter((u) => u.managerId === user!.id), [user]);
  const allGoals = db.goals.all();
  const pending = allGoals.filter((g) => team.some((t) => t.id === g.userId) && g.status === "submitted");

  const data = team.map((t) => {
    const tg = allGoals.filter((g) => g.userId === t.id);
    const avg = tg.length ? Math.round(tg.reduce((s, g) => s + g.progress, 0) / tg.length) : 0;
    return { name: t.name.split(" ")[0], progress: avg, goals: tg.length };
  });
  const avgAll = data.length ? Math.round(data.reduce((s, d) => s + d.progress, 0) / data.length) : 0;

  return (
    <>
      <PageHeader title="Team overview" subtitle="Live snapshot of your team's performance." />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Team size" value={team.length} accent />
        <StatCard label="Avg. progress" value={`${avgAll}%`} />
        <StatCard label="Pending approvals" value={pending.length} hint="Awaiting your review" />
        <StatCard label="Total goals" value={allGoals.filter((g) => team.some((t)=>t.id===g.userId)).length} />
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="font-semibold mb-1">Team performance</div>
        <div className="text-xs text-muted-foreground mb-4">Average goal progress per member</div>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Bar dataKey="progress" fill="var(--glow)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
