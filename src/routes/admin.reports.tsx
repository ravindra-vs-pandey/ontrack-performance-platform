import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader } from "@/components/AppShell";
import { db } from "@/lib/storage";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";

export const Route = createFileRoute("/admin/reports")({ component: Reports });

function Reports() {
  const users = useMemo(() => db.users.all().filter((u) => u.role === "employee"), []);
  const goals = db.goals.all();

  const qoq = [
    { q: "Q1 '25", score: 58 },{ q: "Q2 '25", score: 62 },
    { q: "Q3 '25", score: 68 },{ q: "Q4 '25", score: 71 },
    { q: "Q1 '26", score: 76 },
  ];

  const distribution = [0,1,2,3,4,5,6,7,8].map((n) => ({
    n: `${n} goals`,
    count: users.filter((u) => goals.filter((g)=>g.userId===u.id).length === n).length,
  }));

  // heatmap data: rows = users, cols = quarters; cell = avg progress
  const quarters = ["Q1","Q2","Q3","Q4"] as const;
  const checkins = db.checkins.all();
  const heat = users.map((u) => ({
    user: u,
    cells: quarters.map((q) => {
      const cs = checkins.filter((c) => c.userId === u.id && c.quarter === q);
      const avg = cs.length ? Math.round(cs.reduce((s,c)=>s+c.progress,0)/cs.length) : 0;
      return { q, avg };
    }),
  }));

  return (
    <>
      <PageHeader title="Reports & analytics" subtitle="Quarterly trends, goal distribution, and a team heatmap." />

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-2xl p-6 bg-card border border-border">
          <div className="font-semibold mb-1">QoQ performance</div>
          <div className="text-xs text-muted-foreground mb-4">Org-wide composite score</div>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={qoq}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="q" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={3} dot={{ r: 5, fill: "var(--accent)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl p-6 bg-card border border-border">
          <div className="font-semibold mb-1">Goal distribution</div>
          <div className="text-xs text-muted-foreground mb-4">Goals per employee</div>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="n" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="var(--accent)" radius={[10,10,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-6 bg-card border border-border">
        <div className="font-semibold mb-1">Team progress heatmap</div>
        <div className="text-xs text-muted-foreground mb-4">Quarterly check-in averages</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-muted-foreground">
                <th className="text-left p-2">Employee</th>
                {quarters.map((q) => <th key={q} className="p-2">{q}</th>)}
              </tr>
            </thead>
            <tbody>
              {heat.map((row) => (
                <tr key={row.user.id} className="border-t border-border">
                  <td className="p-2 font-medium">{row.user.name}</td>
                  {row.cells.map((c) => (
                    <td key={c.q} className="p-2">
                      <div
                        className="h-10 rounded-md grid place-items-center text-xs font-semibold"
                        style={{
                          background: `color-mix(in oklab, var(--accent) ${Math.max(8, c.avg)}%, transparent)`,
                          color: c.avg > 50 ? "var(--accent-foreground)" : "var(--foreground)",
                          boxShadow: c.avg > 70 ? "0 0 20px -5px color-mix(in oklab, var(--accent) 60%, transparent)" : undefined,
                        }}
                      >
                        {c.avg}%
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
