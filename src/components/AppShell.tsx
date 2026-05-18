import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard, Target, ClipboardCheck, TrendingUp,
  Users, CheckSquare, BarChart3, Calendar, LogOut, Activity,
} from "lucide-react";
import type { Role } from "@/lib/storage";

const nav: Record<Role, { to: string; label: string; icon: any }[]> = {
  employee: [
    { to: "/employee", label: "Dashboard", icon: LayoutDashboard },
    { to: "/employee/goals", label: "Goals", icon: Target },
    { to: "/employee/checkins", label: "Check-ins", icon: ClipboardCheck },
    { to: "/employee/performance", label: "Performance", icon: TrendingUp },
  ],
  manager: [
    { to: "/manager", label: "Dashboard", icon: LayoutDashboard },
    { to: "/manager/approvals", label: "Goal Approval", icon: CheckSquare },
    { to: "/manager/checkins", label: "Team Check-ins", icon: ClipboardCheck },
    { to: "/manager/analytics", label: "Team Analytics", icon: BarChart3 },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/users", label: "User Management", icon: Users },
    { to: "/admin/cycles", label: "Cycle Management", icon: Calendar },
    { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  ],
};

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const navigate = useNavigate();
  if (!user) return null;
  const items = nav[user.role];
  const theme = user.role === "employee" ? undefined : user.role;

  return (
    <div data-theme={theme} className="min-h-screen flex bg-background text-foreground">
      <aside className="w-64 shrink-0 border-r border-border/60 bg-surface/60 backdrop-blur-xl flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <div className="size-9 rounded-xl grad-primary ring-glow grid place-items-center">
              <Activity className="size-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-bold tracking-tight text-lg leading-none">OnTrack</div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">{user.role}</div>
            </div>
          </div>
        </div>
        <nav className="px-3 flex-1 space-y-1">
          {items.map((it) => {
            const active = loc.pathname === it.to || (it.to !== `/${user.role}` && loc.pathname.startsWith(it.to));
            const Icon = it.icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  active
                    ? "bg-primary text-primary-foreground ring-glow font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-surface-2"
                }`}
              >
                <Icon className="size-4" />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border/60">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-surface-2/60">
            <div className="size-9 rounded-full grad-primary grid place-items-center text-primary-foreground font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-muted-foreground truncate">{user.email}</div>
            </div>
            <button
              onClick={() => { logout(); navigate({ to: "/login" }); }}
              className="p-2 rounded-md hover:bg-surface text-muted-foreground hover:text-foreground"
              aria-label="Log out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden">
        <div className="p-8 max-w-[1400px] mx-auto">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
      <div>
        <h1 className="text-3xl font-bold tracking-tight glow-text">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, accent }: { label: string; value: string | number; hint?: string; accent?: boolean }) {
  return (
    <div className={`glass rounded-2xl p-5 ${accent ? "ring-glow" : ""}`}>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-2 text-3xl font-bold ${accent ? "glow-text text-primary" : ""}`}>{value}</div>
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </div>
  );
}
