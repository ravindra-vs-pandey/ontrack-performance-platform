import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("employee@ontrack.io");
  const [password, setPassword] = useState("employee123");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
      navigate({ to: `/${u.role}` });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to OnTrack">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" value={email} onChange={setEmail} type="email" />
        <Field label="Password" value={password} onChange={setPassword} type="password" />
        <button disabled={busy} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold ring-glow disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-sm text-muted-foreground mt-6 text-center">
        No account? <Link to="/signup" className="text-primary font-medium">Create one</Link>
      </p>
    </AuthLayout>
  );
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-background text-foreground">
      <div className="relative hidden md:flex flex-col justify-between p-12 bg-surface/60 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute top-1/2 -translate-y-1/2 -left-20 size-[400px] rounded-full bg-primary/30 blur-[100px]" />
        <div className="relative z-10 flex items-center gap-2">
          <div className="size-9 rounded-xl grad-primary ring-glow grid place-items-center">
            <Activity className="size-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-lg tracking-tight">OnTrack</span>
        </div>
        <div className="relative z-10">
          <h2 className="text-4xl font-bold leading-tight glow-text">Performance, illuminated.</h2>
          <p className="text-muted-foreground mt-4 max-w-sm">Real-time goal tracking with role-based dashboards and live analytics for every layer of the org.</p>
        </div>
        <div className="relative z-10 text-xs text-muted-foreground">© OnTrack {new Date().getFullYear()}</div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-1.5 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="block text-sm text-muted-foreground mb-1.5">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full px-4 py-3 rounded-xl bg-input/60 border border-border focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none transition"
      />
    </label>
  );
}
