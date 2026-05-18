import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/employee")({ component: EmployeeLayout });

function EmployeeLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/login" });
    else if (user.role !== "employee") navigate({ to: `/${user.role}` });
  }, [user, loading, navigate]);
  if (!user || user.role !== "employee") return null;
  return <AppShell><Outlet /></AppShell>;
}
