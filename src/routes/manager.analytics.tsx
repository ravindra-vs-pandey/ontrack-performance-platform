import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/storage";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

export const Route = createFileRoute("/manager/analytics")({ component: TeamAnalytics });

function TeamAnalytics() {
  const { user } = useAuth();
  const team = useMemo(() => db.users.all().filter((u) => u.managerId === user!.id), [user]);
  const goals = db.goals.all().filter((g) => team.some((t) => t.id === g.userId));

  const perMember = team.map((t) => {
    const tg = goals.filter((g) => g.userId === t.id);
    return {
      name: t.name.split(" ")[0],
      approved: tg.filter((g)=>g.status==="approved").length,
      pending: tg.filter((g)=>g.status==="submitted").length,
      avg: tg.length ? Math.round(tg.reduce((s,g)=>s+g.progress,0)/tg.length) : 0,
    };
  });

  const teamAvg = perMember.length ? Math.round(perMember.reduce((s,m)=>s+m.avg,0)/perMember.length) : 0;

  return (
    <>
      <PageHeader title="Team analytics" subtitle="Comparative performance and insights." />
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass rounded-2xl p-6 col-span-2">
          <div className="font-semibold mb-1">Goals by member</div>
          <div className="text-xs text-muted-foreground mb-4">Approved vs. pending</div>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={perMember}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="approved" stackId="a" fill="var(--glow)" radius={[0,0,0,0]} />
                <Bar dataKey="pending" stackId="a" fill="color-mix(in oklab, var(--glow) 40%, transparent)" radius={[10,10,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-2xl p-6 flex flex-col">
          <div className="font-semibold">Team avg progress</div>
          <div className="flex-1 grid place-items-center relative">
            <div className="h-48 w-48">
              <ResponsiveContainer>
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ name: "t", value: teamAvg, fill: "var(--glow)" }]} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar background={{ fill: "var(--surface-2)" }} dataKey="value" cornerRadius={20} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="absolute text-center">
              <div className="text-4xl font-bold text-primary glow-text">{teamAvg}%</div>
              <div className="text-xs text-muted-foreground">on track</div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="font-semibold mb-3">Individual progress</div>
        <div className="space-y-2">
          {perMember.map((m) => (
            <div key={m.name}>
              <div className="flex justify-between text-sm mb-1">
                <span>{m.name}</span><span className="text-muted-foreground">{m.avg}%</span>
              </div>
              <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                <div className="h-full grad-primary" style={{ width: `${m.avg}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
