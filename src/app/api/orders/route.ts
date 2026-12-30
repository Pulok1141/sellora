import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { generateOrderCode } from "@/lib/format";

const orderItemSchema = z.object({
  productId: z.string().nullable().optional(),
  productName: z.string().min(1),
  variant: z.string().default("Standard"),
  sku: z.string().default(""),
  quantity: z.number().int().min(1).max(999),
  unitPriceCents: z.number().int().min(0),
  unitCostCents: z.number().int().min(0).default(0),
});

const createOrderSchema = z.object({
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().max(40).default(""),
  shippingAddress: z.string().min(2).max(400),
  channel: z.enum(["WHATSAPP", "INSTAGRAM", "MESSENGER", "TIKTOK", "STOREFRONT"]).default("WHATSAPP"),
  status: z
    .enum(["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "RETURNED", "CANCELLED"])
    .default("PENDING"),
  paymentMethod: z
    .enum(["COD", "BKASH", "NAGAD", "ROCKET", "UPAY", "PREPAID", "CARD", "BANK_TRANSFER", "STRIPE_PAYPAL"])
    .default("COD"),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]).default("UNPAID"),
  paymentReference: z.string().max(120).default(""),
  shippingCents: z.number().int().min(0).default(12000),
  discountCents: z.number().int().min(0).default(0),
  courierName: z.string().max(80).default("Express Courier"),
  trackingNumber: z.string().max(80).default(""),
  sourceMessage: z.string().max(3000).nullable().optional(),
  notes: z.string().max(1000).default(""),
  items: z.array(orderItemSchema).min(1),
});

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const channel = searchParams.get("channel");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = { workspaceId: ctx.workspace.id };
  if (status && status !== "ALL") where.status = status;
  if (channel && channel !== "ALL") where.channel = channel;
  if (q) {
    where.OR = [
      { orderCode: { contains: q } },
      { customerName: { contains: q } },
      { customerPhone: { contains: q } },
      { shippingAddress: { contains: q } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: true,
      customer: {
        select: { id: true, riskScore: true, totalOrders: true, returnedOrders: true, tags: true },
      },
      events: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ orders, workspace: ctx.workspace });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const wid = ctx.workspace.id;

    const order = await prisma.$transaction(async (tx) => {
      // Resolve catalog prices/costs where productId is given
      const resolvedItems = [];
      for (const item of d.items) {
        let unitPriceCents = item.unitPriceCents;
        let unitCostCents = item.unitCostCents;
        let productName = item.productName;
        let variant = item.variant;
        let sku = item.sku;

        if (item.productId) {
          const prod = await tx.product.findFirst({
            where: { id: item.productId, workspaceId: wid },
          });
          if (prod) {
            unitPriceCents = item.unitPriceCents || prod.priceCents;
            unitCostCents = prod.costCents;
            productName = prod.name;
            variant = prod.variant;
            sku = prod.sku;

            // Atomically deduct stock (clamped at 0)
            const nextStock = Math.max(0, prod.stock - item.quantity);
            await tx.product.update({
              where: { id: prod.id },
              data: { stock: nextStock },
            });
          }
        }

        resolvedItems.push({
          productId: item.productId || null,
          productName,
          variant,
          sku,
          quantity: item.quantity,
          unitPriceCents,
          unitCostCents,
          lineTotalCents: unitPriceCents * item.quantity,
        });
      }

      const subtotalCents = resolvedItems.reduce((s, i) => s + i.lineTotalCents, 0);
      const costTotalCents = resolvedItems.reduce(
        (s, i) => s + i.unitCostCents * i.quantity,
        0
      );
      const totalCents = Math.max(0, subtotalCents + d.shippingCents - d.discountCents);
      const profitCents = subtotalCents - d.discountCents - costTotalCents;

      // Upsert Customer CRM record
      let customer = d.customerPhone
        ? await tx.customer.findFirst({
            where: { workspaceId: wid, phone: d.customerPhone.trim() },
          })
        : null;

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            workspaceId: wid,
            name: d.customerName.trim(),
            phone: d.customerPhone.trim() || `DM-${Date.now().toString().slice(-6)}`,
            address: d.shippingAddress.trim(),
            channel: d.channel,
            tags: d.paymentStatus === "PAID" ? "Prepaid,New" : "New",
            totalOrders: 1,
            deliveredOrders: d.status === "DELIVERED" ? 1 : 0,
            totalSpentCents: totalCents,
            riskScore: d.paymentMethod === "COD" ? 20 : 6,
          },
        });
      } else {
        const nextTotalOrders = customer.totalOrders + 1;
        const nextTags =
          nextTotalOrders >= 3 && !customer.tags.includes("VIP")
            ? [customer.tags, "VIP"].filter(Boolean).join(",")
            : nextTotalOrders >= 2 && !customer.tags.includes("Repeat")
            ? [customer.tags, "Repeat"].filter(Boolean).join(",")
            : customer.tags;

        customer = await tx.customer.update({
          where: { id: customer.id },
          data: {
            name: d.customerName.trim(),
            address: d.shippingAddress.trim() || customer.address,
            totalOrders: nextTotalOrders,
            totalSpentCents: customer.totalSpentCents + totalCents,
            tags: nextTags,
          },
        });
      }

      const orderCode = generateOrderCode();

      return tx.order.create({
        data: {
          workspaceId: wid,
          orderCode,
          customerId: customer.id,
          customerName: d.customerName.trim(),
          customerPhone: d.customerPhone.trim() || customer.phone,
          shippingAddress: d.shippingAddress.trim(),
          channel: d.channel,
          status: d.status,
          paymentMethod: d.paymentMethod,
          paymentStatus: d.paymentStatus,
          paymentReference: d.paymentReference,
          subtotalCents,
          shippingCents: d.shippingCents,
          discountCents: d.discountCents,
          totalCents,
          costTotalCents,
          profitCents,
          courierName: d.courierName,
          trackingNumber: d.trackingNumber,
          sourceMessage: d.sourceMessage || null,
          notes: d.notes,
          stockDeducted: true,
          items: { create: resolvedItems },
          events: {
            create: [
              {
                status: d.status,
                title: d.sourceMessage ? "Captured via AI Chat Parser" : "Order Created",
                description: `Order ${orderCode} logged from ${d.channel} (${d.paymentMethod}).`,
              },
            ],
          },
        },
        include: {
          items: true,
          events: true,
          customer: true,
        },
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
