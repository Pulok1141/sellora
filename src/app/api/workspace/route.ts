import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { CURRENCIES, slugify } from "@/lib/format";

const PLAN_LIMITS: Record<string, number> = {
  FREE: 30,
  STARTER: 300,
  GROWTH: 2000,
  SCALE: 999999,
};

const updateWorkspaceSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  slug: z.string().min(2).max(60).optional(),
  tagline: z.string().max(160).optional(),
  currency: z.string().optional(),
  defaultShippingCents: z.number().int().min(0).max(500000).optional(),
  brandColor: z.string().max(20).optional(),
  whatsappPhone: z.string().max(40).optional(),
  instagramHandle: z.string().max(60).optional(),
  invoiceFooter: z.string().max(300).optional(),
  plan: z.enum(["FREE", "STARTER", "GROWTH", "SCALE"]).optional(),
  bkashNumber: z.string().max(80).optional(),
  nagadNumber: z.string().max(80).optional(),
  rocketNumber: z.string().max(80).optional(),
  upayNumber: z.string().max(80).optional(),
  bankAccountInfo: z.string().max(240).optional(),
  enabledPayments: z.string().max(240).optional(),
  cloudProvider: z.string().max(60).optional(),
  cloudEndpoint: z.string().max(240).optional(),
  cloudBucket: z.string().max(120).optional(),
});

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const monthlyOrderCount = await prisma.order.count({
    where: { workspaceId: ctx.workspace.id, createdAt: { gte: startOfMonth } },
  });

  return NextResponse.json({
    workspace: ctx.workspace,
    monthlyOrderCount,
  });
}

export async function PATCH(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = updateWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings" },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = { ...parsed.data };

    if (parsed.data.slug) {
      const cleanSlug = slugify(parsed.data.slug);
      if (cleanSlug.length < 2) {
        return NextResponse.json({ error: "Invalid storefront slug" }, { status: 400 });
      }
      const conflict = await prisma.workspace.findFirst({
        where: { slug: cleanSlug, NOT: { id: ctx.workspace.id } },
      });
      if (conflict) {
        return NextResponse.json({ error: "This store URL slug is already taken" }, { status: 409 });
      }
      data.slug = cleanSlug;
    }

    if (parsed.data.currency) {
      const curr = CURRENCIES.find((c) => c.code === parsed.data.currency);
      if (curr) {
        data.currency = curr.code;
        data.currencySymbol = curr.symbol;
      }
    }

    if (parsed.data.plan) {
      data.monthlyOrderLimit = PLAN_LIMITS[parsed.data.plan] ?? 300;
    }

    const updated = await prisma.workspace.update({
      where: { id: ctx.workspace.id },
      data,
    });

    return NextResponse.json({ workspace: updated });
  } catch (error) {
    console.error("Workspace PATCH error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
