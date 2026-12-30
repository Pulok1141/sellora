import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = performance.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Math.max(1, Math.round(performance.now() - startedAt));

    const wid = ctx.workspace.id;
    const [
      users,
      products,
      customers,
      orders,
      expenses,
      templates,
      cloudFiles,
      cloudBackups,
    ] = await Promise.all([
      prisma.user.count({ where: { workspaceId: wid } }),
      prisma.product.count({ where: { workspaceId: wid, isActive: true } }),
      prisma.customer.count({ where: { workspaceId: wid } }),
      prisma.order.count({ where: { workspaceId: wid } }),
      prisma.expense.count({ where: { workspaceId: wid } }),
      prisma.messageTemplate.count({ where: { workspaceId: wid } }),
      prisma.cloudFile.count({ where: { workspaceId: wid } }),
      prisma.cloudBackup.count({ where: { workspaceId: wid } }),
    ]);

    const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
    const engine = dbUrl.startsWith("postgres") ? "PostgreSQL Cloud" : "SQLite Prisma Engine";

    return NextResponse.json({
      status: "CONNECTED",
      dbLatencyMs,
      engine,
      environment: process.env.VERCEL ? "Vercel Serverless Cloud" : "Local Production Node",
      cloudProvider: ctx.workspace.cloudProvider || "NUVIO_FREE_CLOUD",
      cloudBucket: ctx.workspace.cloudBucket || "nuvio-cloud-vault",
      cloudQuotaGb: Math.round((ctx.workspace.cloudQuotaMb || 25600) / 1024),
      tables: {
        users,
        products,
        customers,
        orders,
        expenses,
        templates,
        cloudFiles,
        cloudBackups,
      },
      totalRecords:
        users +
        products +
        customers +
        orders +
        expenses +
        templates +
        cloudFiles +
        cloudBackups,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      { status: "ERROR", error: "Database connection failed" },
      { status: 500 }
    );
  }
}
