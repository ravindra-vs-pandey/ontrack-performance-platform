import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Activity, ArrowRight, BarChart3, Target, Users } from "lucide-react";

export const Route = createFileRoute("/")({ component: Landing });

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && user) navigate({ to: `/${user.role}` });
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
      <div className="absolute top-1/3 -left-40 size-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 -right-40 size-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

      <header className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl grad-primary ring-glow grid place-items-center">
            <Activity className="size-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-lg tracking-tight">OnTrack</span>
        </div>
        <div className="flex gap-3">
          <Link to="/login" className="px-4 py-2 text-sm rounded-lg hover:bg-surface-2 transition">Log in</Link>
          <Link to="/signup" className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground ring-glow font-medium">Get started</Link>
        </div>
      </header>

      <section className="relative z-10 max-w-5xl mx-auto px-8 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs text-muted-foreground mb-8">
          <span className="size-1.5 rounded-full bg-primary animate-pulse" />
          Performance, made luminous
        </div>
        <h1 className="text-6xl md:text-7xl font-bold tracking-tight leading-[1.05]">
          Goals, check-ins<br />
          <span className="glow-text text-primary">on every track.</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
          A modern performance portal for Employees, Managers, and Admins —
          with role-based dashboards, weighted goals, quarterly check-ins, and analytics.
        </p>
        <div className="mt-10 flex gap-3 justify-center">
          <Link to="/signup" className="group px-6 py-3 rounded-xl bg-primary text-primary-foreground ring-glow font-semibold inline-flex items-center gap-2">
            Start free <ArrowRight className="size-4 group-hover:translate-x-0.5 transition" />
          </Link>
          <Link to="/login" className="px-6 py-3 rounded-xl glass font-medium">Sign in</Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Try demo: <code className="text-primary">employee@ontrack.io</code> · <code className="text-primary">manager@ontrack.io</code> · <code className="text-primary">admin@ontrack.io</code> (pwd: <code>employee123</code>/<code>manager123</code>/<code>admin123</code>)
        </p>
      </section>

      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24 grid md:grid-cols-3 gap-5">
        {[
          { i: Target, t: "Weighted goals", d: "Up to 8 goals per cycle, weightages summing to 100%, locked after submission." },
          { i: Users, t: "Role-based views", d: "Yellow for employees, orange for managers, neon-glow admin console." },
          { i: BarChart3, t: "Real analytics", d: "Line, donut, bar and heatmap charts with live progress data." },
        ].map((f) => (
          <div key={f.t} className="glass rounded-2xl p-6">
            <div className="size-10 rounded-lg grad-primary grid place-items-center mb-4">
              <f.i className="size-5 text-primary-foreground" />
            </div>
            <div className="font-semibold text-lg">{f.t}</div>
            <p className="text-sm text-muted-foreground mt-1.5">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
