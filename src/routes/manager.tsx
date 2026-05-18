import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/manager")({ component: ManagerLayout });

function ManagerLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/login" });
    else if (user.role !== "manager") navigate({ to: `/${user.role}` });
  }, [user, loading, navigate]);
  if (!user || user.role !== "manager") return null;
  return <AppShell><Outlet /></AppShell>;
}
