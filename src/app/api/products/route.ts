import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const createProductSchema = z.object({
  name: z.string().min(2).max(120),
  sku: z.string().min(2).max(40),
  category: z.string().max(60).default("General"),
  variant: z.string().max(80).default("Standard"),
  costCents: z.number().int().min(0),
  priceCents: z.number().int().min(0),
  stock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  accentHex: z.string().max(20).default("#14F1C9"),
  imageUrl: z.string().max(500).default(""),
  description: z.string().max(500).default(""),
});

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    where: { workspaceId: ctx.workspace.id, isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products, workspace: ctx.workspace });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        ...parsed.data,
        workspaceId: ctx.workspace.id,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
