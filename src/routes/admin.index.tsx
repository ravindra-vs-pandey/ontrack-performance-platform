import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, StatCard } from "@/components/AppShell";
import { db } from "@/lib/storage";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

export const Route = createFileRoute("/admin/")({ component: AdminDash });

function AdminDash() {
  const users = useMemo(() => db.users.all(), []);
  const goals = db.goals.all();
  const checkins = db.checkins.all();

  const byRole = ["employee","manager","admin"].map((r) => ({
    name: r, value: users.filter((u) => u.role === r).length,
  }));
  const byStatus = ["draft","submitted","approved","rejected"].map((s) => ({
    name: s, value: goals.filter((g) => g.status === s).length,
  }));
  const colors = ["var(--glow)", "oklch(0.7 0.18 200)", "oklch(0.7 0.2 150)", "oklch(0.6 0.05 280)"];

  return (
    <>
      <PageHeader title="Organization overview" subtitle="Health metrics across the entire workspace." />
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total users" value={users.length} accent />
        <StatCard label="Active goals" value={goals.length} />
        <StatCard label="Check-ins logged" value={checkins.length} />
        <StatCard label="Approval rate" value={`${Math.round((goals.filter(g=>g.status==='approved').length/(goals.length||1))*100)}%`} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl p-6 bg-card border border-border shadow-[0_8px_30px_-12px] shadow-foreground/10">
          <div className="font-semibold mb-1">Users by role</div>
          <div className="text-xs text-muted-foreground mb-4">Distribution</div>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byRole} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={4}>
                  {byRole.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl p-6 bg-card border border-border shadow-[0_8px_30px_-12px] shadow-foreground/10">
          <div className="font-semibold mb-1">Goals by status</div>
          <div className="text-xs text-muted-foreground mb-4">Pipeline health</div>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={byStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="value" fill="var(--accent)" radius={[10,10,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
