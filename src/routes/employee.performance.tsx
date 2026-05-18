import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, StatCard } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/storage";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

export const Route = createFileRoute("/employee/performance")({ component: PerfPage });

function PerfPage() {
  const { user } = useAuth();
  const goals = useMemo(() => db.goals.byUser(user!.id), [user]);
  const overall = goals.length
    ? Math.round(goals.reduce((s, g) => s + g.progress * (g.weightage / 100), 0)) : 0;

  const trend = [
    { q: "Q1 '25", you: 45, peers: 52 },
    { q: "Q2 '25", you: 58, peers: 55 },
    { q: "Q3 '25", you: 67, peers: 60 },
    { q: "Q4 '25", you: 71, peers: 64 },
    { q: "Q1 '26", you: overall, peers: 68 },
  ];

  const completion = [
    { name: "Completed", value: goals.filter((g) => g.progress >= 100).length || 1 },
    { name: "On Track", value: goals.filter((g) => g.progress >= 40 && g.progress < 100).length || 2 },
    { name: "At Risk", value: goals.filter((g) => g.progress < 40).length || 1 },
  ];
  const colors = ["var(--glow)", "color-mix(in oklab, var(--glow) 60%, transparent)", "var(--muted-foreground)"];

  return (
    <>
      <PageHeader title="Performance" subtitle="Trends, completion, and summary metrics." />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Composite score" value={`${overall}%`} accent hint="Weighted across goals" />
        <StatCard label="Goals completed" value={goals.filter((g) => g.progress >= 100).length} />
        <StatCard label="Avg. progress" value={`${Math.round((goals.reduce((s,g)=>s+g.progress,0)/(goals.length||1)))}%`} />
        <StatCard label="At risk" value={goals.filter((g)=>g.progress < 40).length} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 glass rounded-2xl p-6">
          <div className="font-semibold">Progress over time</div>
          <div className="text-xs text-muted-foreground mb-4">You vs. team average</div>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="q" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Legend />
                <Line type="monotone" dataKey="you" stroke="var(--glow)" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="peers" stroke="var(--muted-foreground)" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="font-semibold">Goal completion</div>
          <div className="text-xs text-muted-foreground mb-4">Across active goals</div>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={completion} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {completion.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
