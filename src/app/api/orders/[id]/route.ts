import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const patchOrderSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED", "RETURNED", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID"]).optional(),
  courierName: z.string().max(80).optional(),
  trackingNumber: z.string().max(80).optional(),
  notes: z.string().max(1000).optional(),
  shippingAddress: z.string().max(400).optional(),
});

const STATUS_EVENT_COPY: Record<string, { title: string; description: string }> = {
  PENDING: { title: "Marked Pending", description: "Order placed back into review queue." },
  CONFIRMED: { title: "Order Confirmed", description: "Verified with buyer and reserved in inventory." },
  PACKED: { title: "Packed & Labeled", description: "Parcel packed, quality checked, and ready for pickup." },
  SHIPPED: { title: "Shipped with Courier", description: "Handed to delivery partner and in transit." },
  DELIVERED: { title: "Delivered Successfully", description: "Customer received and completed parcel delivery." },
  RETURNED: { title: "Returned to Sender", description: "Parcel returned; inventory stock restored automatically." },
  CANCELLED: { title: "Order Cancelled", description: "Order cancelled; reserved inventory returned to stock." },
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: {
      workspaceId: ctx.workspace.id,
      OR: [{ id }, { orderCode: id }],
    },
    include: {
      items: true,
      events: { orderBy: { createdAt: "asc" } },
      customer: true,
      workspace: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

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
    const parsed = patchOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const existing = await prisma.order.findFirst({
      where: { id, workspaceId: ctx.workspace.id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const nextStatus = parsed.data.status ?? existing.status;
    const statusChanged = parsed.data.status !== undefined && parsed.data.status !== existing.status;
    const isNowRestockStatus = nextStatus === "CANCELLED" || nextStatus === "RETURNED";

    const updated = await prisma.$transaction(async (tx) => {
      let stockDeducted = existing.stockDeducted;

      // Restore stock if newly cancelled or returned
      if (isNowRestockStatus && existing.stockDeducted) {
        for (const item of existing.items) {
          if (item.productId) {
            await tx.product.updateMany({
              where: { id: item.productId, workspaceId: ctx.workspace.id },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
        stockDeducted = false;
      } else if (!isNowRestockStatus && !existing.stockDeducted) {
        // Re-deduct if moved back to active workflow
        for (const item of existing.items) {
          if (item.productId) {
            const p = await tx.product.findFirst({
              where: { id: item.productId, workspaceId: ctx.workspace.id },
            });
            if (p) {
              await tx.product.update({
                where: { id: p.id },
                data: { stock: Math.max(0, p.stock - item.quantity) },
              });
            }
          }
        }
        stockDeducted = true;
      }

      const nextPaymentStatus =
        parsed.data.paymentStatus ??
        (nextStatus === "DELIVERED" ? "PAID" : existing.paymentStatus);

      const nextProfitCents =
        nextStatus === "RETURNED"
          ? -existing.shippingCents
          : nextStatus === "CANCELLED"
          ? 0
          : existing.subtotalCents - existing.discountCents - existing.costTotalCents;

      const updatedOrder = await tx.order.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          courierName: parsed.data.courierName ?? existing.courierName,
          trackingNumber: parsed.data.trackingNumber ?? existing.trackingNumber,
          notes: parsed.data.notes ?? existing.notes,
          shippingAddress: parsed.data.shippingAddress ?? existing.shippingAddress,
          stockDeducted,
          profitCents: nextProfitCents,
        },
        include: {
          items: true,
          events: { orderBy: { createdAt: "desc" } },
          customer: true,
        },
      });

      if (statusChanged) {
        const copy = STATUS_EVENT_COPY[nextStatus] || {
          title: `Status updated to ${nextStatus}`,
          description: "Order pipeline updated.",
        };
        await tx.orderEvent.create({
          data: {
            orderId: existing.id,
            status: nextStatus,
            title: copy.title,
            description:
              nextStatus === "SHIPPED" && updatedOrder.trackingNumber
                ? `Dispatched via ${updatedOrder.courierName} (Tracking: ${updatedOrder.trackingNumber}).`
                : copy.description,
          },
        });

        // Update customer COD risk & delivery telemetry
        if (existing.customerId) {
          const customerOrders = await tx.order.findMany({
            where: { customerId: existing.customerId },
            select: { status: true },
          });
          const delivered = customerOrders.filter((o) => o.status === "DELIVERED").length;
          const returned = customerOrders.filter((o) => o.status === "RETURNED").length;
          const completed = delivered + returned;
          const riskScore =
            completed > 0
              ? Math.min(95, Math.max(4, Math.round((returned / completed) * 85 + (returned > 0 ? 15 : 5))))
              : 15;

          await tx.customer.update({
            where: { id: existing.customerId },
            data: {
              deliveredOrders: delivered,
              returnedOrders: returned,
              riskScore,
            },
          });
        }
      }

      return tx.order.findUnique({
        where: { id: existing.id },
        include: {
          items: true,
          events: { orderBy: { createdAt: "desc" } },
          customer: true,
        },
      });
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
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
  const existing = await prisma.order.findFirst({
    where: { id, workspaceId: ctx.workspace.id },
    include: { items: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    if (existing.stockDeducted) {
      for (const item of existing.items) {
        if (item.productId) {
          await tx.product.updateMany({
            where: { id: item.productId, workspaceId: ctx.workspace.id },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    }
    await tx.order.delete({ where: { id: existing.id } });
  });

  return NextResponse.json({ ok: true });
}
