import React from "react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect("/login");
  }

  return (
    <DashboardShell user={ctx.user} workspace={ctx.workspace}>
      {children}
    </DashboardShell>
  );
}
