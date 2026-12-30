import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const uploadSchema = z.object({
  name: z.string().min(1).max(160),
  mimeType: z.string().min(3).max(120),
  sizeBytes: z.number().int().min(1).max(10_000_000),
  category: z.enum(["MEDIA", "INVOICE", "BACKUP", "DOCUMENT"]).default("MEDIA"),
  provider: z
    .enum(["NUVIO_FREE_CLOUD", "CLOUDINARY_FREE", "SUPABASE_FREE"])
    .default("NUVIO_FREE_CLOUD"),
  url: z.string().min(5),
});

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [files, backups, counts] = await Promise.all([
    prisma.cloudFile.findMany({
      where: { workspaceId: ctx.workspace.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.cloudBackup.findMany({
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
      take: 20,
    }),
    Promise.all([
      prisma.order.count({ where: { workspaceId: ctx.workspace.id } }),
      prisma.product.count({ where: { workspaceId: ctx.workspace.id, isActive: true } }),
      prisma.customer.count({ where: { workspaceId: ctx.workspace.id } }),
      prisma.user.count({ where: { workspaceId: ctx.workspace.id } }),
    ]),
  ]);

  const usedBytes =
    files.reduce((s, f) => s + f.sizeBytes, 0) +
    backups.reduce((s, b) => s + b.sizeBytes, 0);

  return NextResponse.json({
    files,
    backups,
    workspace: ctx.workspace,
    storage: {
      usedBytes,
      quotaMb: ctx.workspace.cloudQuotaMb || 25600,
      totalRecords: counts.reduce((a, b) => a + b, 0),
      orders: counts[0],
      products: counts[1],
      customers: counts[2],
      users: counts[3],
    },
  });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = uploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid file upload" },
        { status: 400 }
      );
    }

    const file = await prisma.cloudFile.create({
      data: {
        workspaceId: ctx.workspace.id,
        name: parsed.data.name,
        mimeType: parsed.data.mimeType,
        sizeBytes: parsed.data.sizeBytes,
        category: parsed.data.category,
        provider: parsed.data.provider,
        url: parsed.data.url,
        uploadedBy: ctx.user.name,
      },
    });

    return NextResponse.json({ file }, { status: 201 });
  } catch (error) {
    console.error("Cloud file upload error:", error);
    return NextResponse.json({ error: "Failed to store file in cloud" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing file id" }, { status: 400 });
  }

  await prisma.cloudFile.deleteMany({
    where: { id, workspaceId: ctx.workspace.id },
  });

  return NextResponse.json({ ok: true });
}
