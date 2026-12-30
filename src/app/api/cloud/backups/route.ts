import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const downloadId = searchParams.get("downloadId");

  if (downloadId) {
    const backup = await prisma.cloudBackup.findFirst({
      where: { id: downloadId, workspaceId: ctx.workspace.id },
    });
    if (!backup) {
      return NextResponse.json({ error: "Backup not found" }, { status: 404 });
    }
    return new NextResponse(backup.snapshot, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="mahmudul-hasan-pulok-cloud-backup-${backup.id}.json"`,
      },
    });
  }

  const backups = await prisma.cloudBackup.findMany({
    where: { workspaceId: ctx.workspace.id },
    select: {
      id: true,
      label: true,
      provider: true,
      recordCount: true,
      sizeBytes: true,
      createdBy: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ backups });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const label =
      typeof body.label === "string" && body.label.trim()
        ? body.label.trim().slice(0, 100)
        : `Cloud Snapshot — ${new Date().toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}`;

    const wid = ctx.workspace.id;
    const [workspace, users, products, customers, orders, expenses, templates] =
      await Promise.all([
        prisma.workspace.findUnique({ where: { id: wid } }),
        prisma.user.findMany({
          where: { workspaceId: wid },
          select: { id: true, name: true, email: true, role: true, createdAt: true },
        }),
        prisma.product.findMany({ where: { workspaceId: wid } }),
        prisma.customer.findMany({ where: { workspaceId: wid } }),
        prisma.order.findMany({
          where: { workspaceId: wid },
          include: { items: true, events: true },
        }),
        prisma.expense.findMany({ where: { workspaceId: wid } }),
        prisma.messageTemplate.findMany({ where: { workspaceId: wid } }),
      ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      version: "2.0",
      workspace,
      users,
      products,
      customers,
      orders,
      expenses,
      templates,
    };

    const snapshot = JSON.stringify(payload);
    const sizeBytes = Buffer.byteLength(snapshot, "utf8");
    const recordCount =
      users.length +
      products.length +
      customers.length +
      orders.length +
      expenses.length +
      templates.length;

    const backup = await prisma.cloudBackup.create({
      data: {
        workspaceId: wid,
        label,
        provider: ctx.workspace.cloudProvider || "NUVIO_FREE_CLOUD",
        recordCount,
        sizeBytes,
        snapshot,
        createdBy: ctx.user.name,
      },
      select: {
        id: true,
        label: true,
        provider: true,
        recordCount: true,
        sizeBytes: true,
        createdBy: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ backup }, { status: 201 });
  } catch (error) {
    console.error("Cloud backup error:", error);
    return NextResponse.json({ error: "Cloud snapshot failed" }, { status: 500 });
  }
}
