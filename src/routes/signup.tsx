import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { AuthLayout, Field } from "./login";
import type { Role } from "@/lib/storage";

export const Route = createFileRoute("/signup")({ component: SignupPage });

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("employee");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password needs at least 6 characters");
    setBusy(true);
    try {
      const u = await signup({ name, email, password, role });
      toast.success(`Welcome, ${u.name.split(" ")[0]}`);
      navigate({ to: `/${u.role}` });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="Pick a role and start tracking">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" value={name} onChange={setName} />
        <Field label="Email" value={email} onChange={setEmail} type="email" />
        <Field label="Password" value={password} onChange={setPassword} type="password" />
        <div>
          <span className="block text-sm text-muted-foreground mb-1.5">Role</span>
          <div className="grid grid-cols-3 gap-2">
            {(["employee","manager","admin"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2.5 rounded-lg text-sm font-medium capitalize transition ${
                  role === r ? "bg-primary text-primary-foreground ring-glow" : "bg-input/60 border border-border hover:border-primary/40"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <button disabled={busy} className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold ring-glow disabled:opacity-60">
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="text-sm text-muted-foreground mt-6 text-center">
        Have an account? <Link to="/login" className="text-primary font-medium">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
