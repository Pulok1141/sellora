import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  const { orderCode } = await context.params;

  const order = await prisma.order.findFirst({
    where: { orderCode: orderCode.toUpperCase() },
    include: {
      items: {
        select: {
          id: true,
          productName: true,
          variant: true,
          quantity: true,
          unitPriceCents: true,
          lineTotalCents: true,
        },
      },
      events: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          status: true,
          title: true,
          description: true,
          createdAt: true,
        },
      },
      workspace: {
        select: {
          name: true,
          slug: true,
          tagline: true,
          currency: true,
          currencySymbol: true,
          brandColor: true,
          whatsappPhone: true,
          instagramHandle: true,
          invoiceFooter: true,
        },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Tracking code not found" }, { status: 404 });
  }

  // Never expose internal cost/profit publicly
  return NextResponse.json({
    order: {
      orderCode: order.orderCode,
      customerName: order.customerName,
      shippingAddress: order.shippingAddress,
      channel: order.channel,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      subtotalCents: order.subtotalCents,
      shippingCents: order.shippingCents,
      discountCents: order.discountCents,
      totalCents: order.totalCents,
      courierName: order.courierName,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
      events: order.events,
    },
    store: order.workspace,
  });
}
