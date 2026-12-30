import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const executeSchema = z.object({
  type: z.enum([
    "RESTOCK_LOW_STOCK",
    "CREATE_TEMPLATE",
    "CREATE_PRODUCT",
    "CONFIRM_SAFE_ORDERS",
  ]),
  payload: z.record(z.unknown()).default({}),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = executeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid AI action request" }, { status: 400 });
    }

    const wid = ctx.workspace.id;
    const { type, payload } = parsed.data;

    if (type === "RESTOCK_LOW_STOCK") {
      const addUnits = Math.min(200, Math.max(1, Number(payload.addUnits) || 20));
      const ids = Array.isArray(payload.productIds)
        ? payload.productIds.filter((x): x is string => typeof x === "string")
        : [];

      const products =
        ids.length > 0
          ? await prisma.product.findMany({ where: { workspaceId: wid, id: { in: ids } } })
          : (await prisma.product.findMany({ where: { workspaceId: wid, isActive: true } })).filter(
              (p) => p.stock <= p.lowStockThreshold
            );

      await prisma.$transaction(
        products.map((p) =>
          prisma.product.update({
            where: { id: p.id },
            data: { stock: { increment: addUnits } },
          })
        )
      );

      return NextResponse.json({
        ok: true,
        summary: `Restocked ${products.length} low-stock SKU${products.length === 1 ? "" : "s"} (+${addUnits} units each).`,
      });
    }

    if (type === "CREATE_TEMPLATE") {
      const name = String(payload.name || "AI Generated Template").slice(0, 100);
      const category = String(payload.category || "VIP_PROMO");
      const templateBody = String(payload.body || "").slice(0, 2000);
      if (!templateBody) {
        return NextResponse.json({ error: "Template body required" }, { status: 400 });
      }

      const template = await prisma.messageTemplate.create({
        data: {
          workspaceId: wid,
          name,
          category,
          body: templateBody,
        },
      });

      return NextResponse.json({
        ok: true,
        template,
        summary: `Saved "${template.name}" to your WhatsApp/DM Automations library.`,
      });
    }

    if (type === "CREATE_PRODUCT") {
      const name = String(payload.name || "AI Studio Drop").slice(0, 120);
      const category = String(payload.category || "Featured").slice(0, 60);
      const costCents = Math.max(0, Number(payload.costCents) || 1500);
      const priceCents = Math.max(costCents + 100, Number(payload.priceCents) || 4900);
      const description = String(payload.description || "").slice(0, 500);
      const sku = `AI-${Math.floor(1000 + Math.random() * 8999)}`;

      const product = await prisma.product.create({
        data: {
          workspaceId: wid,
          name,
          sku,
          category,
          variant: "Launch Edition",
          costCents,
          priceCents,
          stock: 25,
          lowStockThreshold: 6,
          accentHex: "#14F1C9",
          description,
        },
      });

      return NextResponse.json({
        ok: true,
        product,
        summary: `Added "${product.name}" (${product.sku}) directly to your live Catalog & Mini-Storefront!`,
      });
    }

    if (type === "CONFIRM_SAFE_ORDERS") {
      const ids = Array.isArray(payload.orderIds)
        ? payload.orderIds.filter((x): x is string => typeof x === "string")
        : [];

      const pending = await prisma.order.findMany({
        where: {
          workspaceId: wid,
          status: "PENDING",
          ...(ids.length > 0 ? { id: { in: ids } } : {}),
        },
        include: { customer: true },
      });

      const safeOrders = pending.filter((o) => (o.customer?.riskScore ?? 15) < 45);

      await prisma.$transaction(
        safeOrders.flatMap((o) => [
          prisma.order.update({
            where: { id: o.id },
            data: { status: "CONFIRMED" },
          }),
          prisma.orderEvent.create({
            data: {
              orderId: o.id,
              status: "CONFIRMED",
              title: "AI Verified & Confirmed",
              description: "Low-risk order auto-confirmed by Sellora Neural Core AI.",
            },
          }),
        ])
      );

      return NextResponse.json({
        ok: true,
        summary: `Verified and confirmed ${safeOrders.length} low-risk pending order${safeOrders.length === 1 ? "" : "s"}.`,
      });
    }

    return NextResponse.json({ error: "Unknown AI action" }, { status: 400 });
  } catch (error) {
    console.error("AI Execute error:", error);
    return NextResponse.json({ error: "Failed to execute AI action" }, { status: 500 });
  }
}
