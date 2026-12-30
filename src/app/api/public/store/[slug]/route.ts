import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/format";

const checkoutSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(5).max(40),
  shippingAddress: z.string().min(5).max(400),
  paymentMethod: z
    .enum(["COD", "BKASH", "NAGAD", "ROCKET", "UPAY", "CARD", "BANK_TRANSFER", "STRIPE_PAYPAL", "PREPAID"])
    .default("COD"),
  paymentReference: z.string().max(120).default(""),
  notes: z.string().max(400).default(""),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      tagline: true,
      currency: true,
      currencySymbol: true,
      defaultShippingCents: true,
      brandColor: true,
      whatsappPhone: true,
      instagramHandle: true,
      bkashNumber: true,
      nagadNumber: true,
      rocketNumber: true,
      upayNumber: true,
      bankAccountInfo: true,
      enabledPayments: true,
    },
  });

  if (!workspace) {
    return NextResponse.json({ error: "Storefront not found" }, { status: 404 });
  }

  const products = await prisma.product.findMany({
    where: { workspaceId: workspace.id, isActive: true },
    select: {
      id: true,
      name: true,
      sku: true,
      category: true,
      variant: true,
      priceCents: true,
      stock: true,
      accentHex: true,
      imageUrl: true,
      description: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ store: workspace, products });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    const workspace = await prisma.workspace.findUnique({ where: { slug } });
    if (!workspace) {
      return NextResponse.json({ error: "Storefront not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all checkout fields" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const order = await prisma.$transaction(async (tx) => {
      const resolvedItems = [];

      for (const reqItem of d.items) {
        const product = await tx.product.findFirst({
          where: { id: reqItem.productId, workspaceId: workspace.id, isActive: true },
        });
        if (!product) {
          throw new Error("One of the selected products is no longer available");
        }
        if (product.stock < reqItem.quantity) {
          throw new Error(`Only ${product.stock} left in stock for ${product.name}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - reqItem.quantity },
        });

        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          variant: product.variant,
          sku: product.sku,
          quantity: reqItem.quantity,
          unitPriceCents: product.priceCents,
          unitCostCents: product.costCents,
          lineTotalCents: product.priceCents * reqItem.quantity,
        });
      }

      const subtotalCents = resolvedItems.reduce((s, i) => s + i.lineTotalCents, 0);
      const costTotalCents = resolvedItems.reduce(
        (s, i) => s + i.unitCostCents * i.quantity,
        0
      );
      const shippingCents = workspace.defaultShippingCents;
      const totalCents = subtotalCents + shippingCents;
      const profitCents = subtotalCents - costTotalCents;

      let customer = await tx.customer.findFirst({
        where: { workspaceId: workspace.id, phone: d.customerPhone.trim() },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            workspaceId: workspace.id,
            name: d.customerName.trim(),
            phone: d.customerPhone.trim(),
            address: d.shippingAddress.trim(),
            channel: "STOREFRONT",
            tags: d.paymentMethod === "CARD" ? "Storefront,Prepaid" : "Storefront",
            totalOrders: 1,
            totalSpentCents: totalCents,
            riskScore: d.paymentMethod === "COD" ? 18 : 5,
          },
        });
      } else {
        customer = await tx.customer.update({
          where: { id: customer.id },
          data: {
            name: d.customerName.trim(),
            address: d.shippingAddress.trim(),
            totalOrders: { increment: 1 },
            totalSpentCents: { increment: totalCents },
          },
        });
      }

      const orderCode = generateOrderCode();

      const isPaidMethod = d.paymentMethod !== "COD";
      return tx.order.create({
        data: {
          workspaceId: workspace.id,
          orderCode,
          customerId: customer.id,
          customerName: d.customerName.trim(),
          customerPhone: d.customerPhone.trim(),
          shippingAddress: d.shippingAddress.trim(),
          channel: "STOREFRONT",
          status: isPaidMethod ? "CONFIRMED" : "PENDING",
          paymentMethod: d.paymentMethod,
          paymentStatus: isPaidMethod ? "PAID" : "UNPAID",
          paymentReference: d.paymentReference,
          subtotalCents,
          shippingCents,
          discountCents: 0,
          totalCents,
          costTotalCents,
          profitCents,
          courierName: "Express Courier",
          notes: d.notes,
          stockDeducted: true,
          items: { create: resolvedItems },
          events: {
            create: [
              {
                status: d.paymentMethod === "CARD" ? "CONFIRMED" : "PENDING",
                title: "Order Placed via Mini-Storefront",
                description: `Self-checkout order ${orderCode} received from ${workspace.name} storefront.`,
              },
            ],
          },
        },
      });
    });

    return NextResponse.json({ orderCode: order.orderCode, orderId: order.id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
