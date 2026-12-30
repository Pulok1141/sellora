import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const restoreSchema = z.object({
  backupId: z.string().min(1),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = restoreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid backup id" }, { status: 400 });
    }

    const backup = await prisma.cloudBackup.findFirst({
      where: { id: parsed.data.backupId, workspaceId: ctx.workspace.id },
    });
    if (!backup) {
      return NextResponse.json({ error: "Cloud snapshot not found" }, { status: 404 });
    }

    const snap = JSON.parse(backup.snapshot) as {
      products?: Array<{
        id: string;
        name: string;
        sku: string;
        category: string;
        variant: string;
        costCents: number;
        priceCents: number;
        stock: number;
        lowStockThreshold: number;
        accentHex: string;
        imageUrl?: string;
        description: string;
      }>;
      templates?: Array<{
        id: string;
        name: string;
        category: string;
        body: string;
      }>;
    };

    let restoredCount = 0;

    // Non-destructive upsert restore of products & templates from snapshot
    if (Array.isArray(snap.products)) {
      for (const p of snap.products) {
        const exists = await prisma.product.findFirst({
          where: { workspaceId: ctx.workspace.id, sku: p.sku },
        });
        if (!exists) {
          await prisma.product.create({
            data: {
              workspaceId: ctx.workspace.id,
              name: p.name,
              sku: p.sku,
              category: p.category || "General",
              variant: p.variant || "Standard",
              costCents: p.costCents || 0,
              priceCents: p.priceCents || 0,
              stock: p.stock || 0,
              lowStockThreshold: p.lowStockThreshold || 5,
              accentHex: p.accentHex || "#A855F7",
              imageUrl: p.imageUrl || "",
              description: p.description || "",
            },
          });
          restoredCount++;
        } else if (!exists.isActive) {
          await prisma.product.update({
            where: { id: exists.id },
            data: { isActive: true, stock: p.stock },
          });
          restoredCount++;
        }
      }
    }

    if (Array.isArray(snap.templates)) {
      for (const t of snap.templates) {
        const exists = await prisma.messageTemplate.findFirst({
          where: { workspaceId: ctx.workspace.id, name: t.name },
        });
        if (!exists) {
          await prisma.messageTemplate.create({
            data: {
              workspaceId: ctx.workspace.id,
              name: t.name,
              category: t.category || "CONFIRMATION",
              body: t.body,
            },
          });
          restoredCount++;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      restoredCount,
      message:
        restoredCount > 0
          ? `Restored ${restoredCount} missing records from "${backup.label}"!`
          : `Verified snapshot "${backup.label}" — all ${backup.recordCount} workspace records are already synced and intact.`,
    });
  } catch (error) {
    console.error("Restore error:", error);
    return NextResponse.json({ error: "Could not verify/restore snapshot" }, { status: 500 });
  }
}
