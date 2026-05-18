import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, StatCard } from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/storage";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  RadialBarChart, RadialBar, PolarAngleAxis,
} from "recharts";
import { CheckCircle2, Circle, Clock, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/employee/")({ component: EmployeeDashboard });

function EmployeeDashboard() {
  const { user } = useAuth();
  const goals = useMemo(() => db.goals.byUser(user!.id), [user]);
  const checkins = useMemo(() => db.checkins.byUser(user!.id), [user]);

  const overall = goals.length
    ? Math.round(goals.reduce((s, g) => s + g.progress * (g.weightage / 100), 0))
    : 0;

  const trend = [
    { m: "Jan", v: 22 },{ m: "Feb", v: 31 },{ m: "Mar", v: 44 },
    { m: "Apr", v: 52 },{ m: "May", v: 61 },{ m: "Jun", v: overall },
  ];

  const tasks = [
    { id: 1, t: "Submit Q2 check-in", done: checkins.some((c) => c.quarter === "Q2") },
    { id: 2, t: "Review goal weightages", done: goals.length > 0 },
    { id: 3, t: "1:1 prep notes", done: false },
    { id: 4, t: "Mentorship session", done: false },
  ];
  const tasksDone = tasks.filter((t) => t.done).length;
  const tasksPct = Math.round((tasksDone / tasks.length) * 100);

  return (
    <>
      <PageHeader
        title={`Hi, ${user!.name.split(" ")[0]} 👋`}
        subtitle="Here's how your performance is trending."
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Overall progress" value={`${overall}%`} hint="Weighted across goals" accent />
        <StatCard label="Active goals" value={goals.length} hint={`${goals.filter(g=>g.status==='approved').length} approved`} />
        <StatCard label="Check-ins" value={checkins.length} hint="This cycle" />
        <StatCard label="Daily tasks" value={`${tasksDone}/${tasks.length}`} hint={`${tasksPct}% complete`} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="col-span-2 glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-semibold">Performance trend</div>
              <div className="text-xs text-muted-foreground">Weighted progress (last 6 months)</div>
            </div>
            <div className="text-xs px-2 py-1 rounded-md bg-primary/15 text-primary inline-flex items-center gap-1">
              <ArrowUpRight className="size-3" /> +18%
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <defs>
                  <linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--glow)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--glow)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="m" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="v" stroke="var(--glow)" strokeWidth={3}
                  dot={{ r: 4, fill: "var(--glow)" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 flex flex-col">
          <div className="font-semibold">Overall completion</div>
          <div className="text-xs text-muted-foreground">Weighted goal progress</div>
          <div className="flex-1 grid place-items-center relative">
            <div className="h-48 w-48">
              <ResponsiveContainer>
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ name: "p", value: overall, fill: "var(--glow)" }]} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar background={{ fill: "var(--surface-2)" }} dataKey="value" cornerRadius={20} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="absolute text-center">
              <div className="text-4xl font-bold glow-text text-primary">{overall}%</div>
              <div className="text-xs text-muted-foreground">on track</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Today's tasks</div>
            <Clock className="size-4 text-muted-foreground" />
          </div>
          <ul className="space-y-2.5">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-2/50">
                {t.done ? <CheckCircle2 className="size-5 text-primary" /> : <Circle className="size-5 text-muted-foreground" />}
                <span className={t.done ? "line-through text-muted-foreground" : ""}>{t.t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Active goals</div>
            <Link to="/employee/goals" className="text-xs text-primary inline-flex items-center gap-1">Manage <ArrowUpRight className="size-3" /></Link>
          </div>
          <ul className="space-y-3">
            {goals.slice(0, 4).map((g) => (
              <li key={g.id}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="truncate">{g.title}</span>
                  <span className="text-muted-foreground">{g.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-2 overflow-hidden">
                  <div className="h-full grad-primary transition-all" style={{ width: `${g.progress}%` }} />
                </div>
              </li>
            ))}
            {!goals.length && <li className="text-sm text-muted-foreground">No goals yet. Create one in the Goals page.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
