import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { db, uid, type Cycle } from "@/lib/storage";
import { toast } from "sonner";
import { Plus, Calendar } from "lucide-react";

export const Route = createFileRoute("/admin/cycles")({ component: Cycles });

function Cycles() {
  const [cycles, setCycles] = useState<Cycle[]>(db.cycles.all());

  const add = () => {
    const c: Cycle = {
      id: uid(),
      name: `Cycle ${cycles.length + 1}`,
      goalSettingStart: new Date().toISOString().slice(0, 10),
      goalSettingEnd: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      checkinWindow: [
        { quarter: "Q1", start: "2026-03-15", end: "2026-04-15" },
        { quarter: "Q2", start: "2026-06-15", end: "2026-07-15" },
        { quarter: "Q3", start: "2026-09-15", end: "2026-10-15" },
        { quarter: "Q4", start: "2026-12-15", end: "2027-01-15" },
      ],
    };
    const next = [...cycles, c];
    setCycles(next); db.cycles.save(next);
    toast.success("Cycle created");
  };

  const update = (id: string, patch: Partial<Cycle>) => {
    const next = cycles.map((c) => c.id === id ? { ...c, ...patch } : c);
    setCycles(next); db.cycles.save(next);
  };

  return (
    <>
      <PageHeader
        title="Cycle management"
        subtitle="Define performance cycles and check-in windows."
        actions={
          <button onClick={add} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium inline-flex items-center gap-2 text-sm ring-glow">
            <Plus className="size-4" /> New cycle
          </button>
        }
      />
      <div className="space-y-4">
        {cycles.map((c) => (
          <div key={c.id} className="rounded-2xl p-6 bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-xl bg-accent/15 text-accent grid place-items-center">
                <Calendar className="size-5" />
              </div>
              <input
                value={c.name}
                onChange={(e) => update(c.id, { name: e.target.value })}
                className="text-lg font-semibold bg-transparent outline-none border-b border-transparent focus:border-accent flex-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <label className="text-sm">
                <span className="block text-muted-foreground text-xs mb-1">Goal setting starts</span>
                <input type="date" value={c.goalSettingStart} onChange={(e) => update(c.id, { goalSettingStart: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border" />
              </label>
              <label className="text-sm">
                <span className="block text-muted-foreground text-xs mb-1">Goal setting ends</span>
                <input type="date" value={c.goalSettingEnd} onChange={(e) => update(c.id, { goalSettingEnd: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border" />
              </label>
            </div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Check-in windows</div>
            <div className="grid grid-cols-4 gap-2">
              {c.checkinWindow.map((w, i) => (
                <div key={w.quarter} className="p-3 rounded-lg bg-surface-2/70 text-sm">
                  <div className="font-semibold text-accent">{w.quarter}</div>
                  <input type="date" value={w.start} onChange={(e) => {
                    const wins = [...c.checkinWindow]; wins[i] = { ...w, start: e.target.value };
                    update(c.id, { checkinWindow: wins });
                  }} className="mt-1 w-full px-2 py-1 rounded bg-input border border-border text-xs" />
                  <input type="date" value={w.end} onChange={(e) => {
                    const wins = [...c.checkinWindow]; wins[i] = { ...w, end: e.target.value };
                    update(c.id, { checkinWindow: wins });
                  }} className="mt-1 w-full px-2 py-1 rounded bg-input border border-border text-xs" />
                </div>
              ))}
            </div>
          </div>
        ))}
        {!cycles.length && <div className="rounded-2xl p-12 text-center text-muted-foreground bg-card border border-border">No cycles defined.</div>}
      </div>
    </>
  );
}
