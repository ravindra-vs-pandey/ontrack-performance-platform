import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/AppShell";
import { db, uid, type Role, type User } from "@/lib/storage";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/admin/users")({ component: Users });

function Users() {
  const [users, setUsers] = useState<User[]>(db.users.all());
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "employee" as Role, managerId: "" });

  const managers = users.filter((u) => u.role === "manager");

  const add = () => {
    if (!form.name || !form.email || !form.password) return toast.error("Fill all fields");
    if (db.users.byEmail(form.email)) return toast.error("Email exists");
    const u: User = { id: uid(), ...form, managerId: form.managerId || undefined, createdAt: new Date().toISOString() };
    db.users.upsert(u);
    setUsers([...db.users.all()]);
    setShow(false);
    setForm({ name: "", email: "", password: "", role: "employee", managerId: "" });
    toast.success("User created");
  };

  const remove = (id: string) => {
    db.users.remove(id);
    setUsers([...db.users.all()]);
    toast.success("User removed");
  };

  const setManager = (uid: string, mid: string) => {
    const u = db.users.byId(uid);
    if (!u) return;
    db.users.upsert({ ...u, managerId: mid || undefined });
    setUsers([...db.users.all()]);
  };

  return (
    <>
      <PageHeader
        title="User management"
        subtitle="Create users, assign managers, and manage roles."
        actions={
          <button onClick={() => setShow(true)} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium inline-flex items-center gap-2 text-sm ring-glow">
            <Plus className="size-4" /> New user
          </button>
        }
      />

      {show && (
        <div className="rounded-2xl p-6 mb-6 bg-card border border-accent/40 ring-glow">
          <div className="font-semibold mb-4">Add user</div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="px-3 py-2 rounded-lg bg-input border border-border" />
            <input placeholder="Email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} className="px-3 py-2 rounded-lg bg-input border border-border" />
            <input placeholder="Password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} className="px-3 py-2 rounded-lg bg-input border border-border" />
            <select value={form.role} onChange={(e)=>setForm({...form,role:e.target.value as Role})} className="px-3 py-2 rounded-lg bg-input border border-border">
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            {form.role === "employee" && (
              <select value={form.managerId} onChange={(e)=>setForm({...form,managerId:e.target.value})} className="px-3 py-2 rounded-lg bg-input border border-border col-span-2">
                <option value="">No manager</option>
                {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={add} className="px-4 py-2 rounded-lg bg-accent text-accent-foreground font-medium">Create</button>
            <button onClick={()=>setShow(false)} className="px-4 py-2 rounded-lg bg-muted">Cancel</button>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left p-4">User</th>
              <th className="text-left p-4">Role</th>
              <th className="text-left p-4">Manager</th>
              <th className="text-right p-4"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-full grad-primary grid place-items-center text-primary-foreground font-bold">{u.name.charAt(0)}</div>
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider bg-accent/15 text-accent">{u.role}</span>
                </td>
                <td className="p-4">
                  {u.role === "employee" ? (
                    <select value={u.managerId || ""} onChange={(e)=>setManager(u.id, e.target.value)} className="px-2 py-1 rounded-md bg-input border border-border text-sm">
                      <option value="">—</option>
                      {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  ) : <span className="text-muted-foreground text-xs">—</span>}
                </td>
                <td className="p-4 text-right">
                  <button onClick={()=>remove(u.id)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
