import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const patchProductSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  sku: z.string().min(2).max(40).optional(),
  category: z.string().max(60).optional(),
  variant: z.string().max(80).optional(),
  costCents: z.number().int().min(0).optional(),
  priceCents: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  stockDelta: z.number().int().optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  accentHex: z.string().max(20).optional(),
  imageUrl: z.string().max(500).optional(),
  description: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = patchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product update" }, { status: 400 });
    }

    const existing = await prisma.product.findFirst({
      where: { id, workspaceId: ctx.workspace.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const { stockDelta, ...rest } = parsed.data;
    const nextStock =
      stockDelta !== undefined
        ? Math.max(0, existing.stock + stockDelta)
        : rest.stock ?? existing.stock;

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...rest,
        stock: nextStock,
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await prisma.product.updateMany({
    where: { id, workspaceId: ctx.workspace.id },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}
