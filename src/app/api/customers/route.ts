import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const createCustomerSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().min(3).max(40),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().max(300).default(""),
  city: z.string().max(80).default(""),
  channel: z.enum(["WHATSAPP", "INSTAGRAM", "MESSENGER", "TIKTOK", "STOREFRONT"]).default("WHATSAPP"),
  tags: z.string().max(200).default("New"),
  notes: z.string().max(500).default(""),
});

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const segment = searchParams.get("segment") || "ALL";

  const where: Record<string, unknown> = { workspaceId: ctx.workspace.id };
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { phone: { contains: q } },
      { city: { contains: q } },
      { tags: { contains: q } },
    ];
  }
  if (segment === "VIP") where.totalOrders = { gte: 3 };
  if (segment === "HIGH_RISK") where.riskScore = { gte: 50 };

  const customers = await prisma.customer.findMany({
    where,
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, orderCode: true, status: true, totalCents: true, createdAt: true },
      },
    },
    orderBy: { totalSpentCents: "desc" },
  });

  return NextResponse.json({ customers, workspace: ctx.workspace });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid customer payload" }, { status: 400 });
    }

    const customer = await prisma.customer.create({
      data: {
        workspaceId: ctx.workspace.id,
        name: parsed.data.name.trim(),
        phone: parsed.data.phone.trim(),
        email: parsed.data.email || null,
        address: parsed.data.address,
        city: parsed.data.city,
        channel: parsed.data.channel,
        tags: parsed.data.tags,
        notes: parsed.data.notes,
      },
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    console.error("Create customer error:", error);
    return NextResponse.json({ error: "Failed to add customer" }, { status: 500 });
  }
}
