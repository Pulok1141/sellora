import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rangeDays = Math.min(90, Math.max(7, Number(searchParams.get("range")) || 30));
  const since = new Date();
  since.setDate(since.getDate() - rangeDays);

  const wid = ctx.workspace.id;

  const [orders, products, customers, expenses, recentEvents] = await Promise.all([
    prisma.order.findMany({
      where: { workspaceId: wid },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { workspaceId: wid, isActive: true },
      orderBy: { stock: "asc" },
    }),
    prisma.customer.findMany({
      where: { workspaceId: wid },
      orderBy: { totalSpentCents: "desc" },
    }),
    prisma.expense.findMany({
      where: { workspaceId: wid, date: { gte: since } },
      orderBy: { date: "desc" },
    }),
    prisma.orderEvent.findMany({
      where: { order: { workspaceId: wid } },
      include: { order: { select: { orderCode: true, customerName: true, channel: true } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const rangedOrders = orders.filter((o) => o.createdAt >= since);
  const nonCancelled = rangedOrders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "RETURNED"
  );

  const grossRevenueCents = nonCancelled.reduce((s, o) => s + o.totalCents, 0);
  const grossProfitCents = rangedOrders.reduce((s, o) => s + o.profitCents, 0);
  const totalExpensesCents = expenses.reduce((s, e) => s + e.amountCents, 0);
  const adSpendCents = expenses
    .filter((e) => e.category === "ADS")
    .reduce((s, e) => s + e.amountCents, 0);
  const netProfitCents = grossProfitCents - totalExpensesCents;
  const roas = adSpendCents > 0 ? Number((grossRevenueCents / adSpendCents).toFixed(2)) : 0;

  const activeOrdersCount = orders.filter((o) =>
    ["PENDING", "CONFIRMED", "PACKED", "SHIPPED"].includes(o.status)
  ).length;
  const deliveredCount = rangedOrders.filter((o) => o.status === "DELIVERED").length;
  const returnedCount = rangedOrders.filter((o) => o.status === "RETURNED").length;
  const completedCount = deliveredCount + returnedCount;
  const deliverySuccessRate =
    completedCount > 0 ? Math.round((deliveredCount / completedCount) * 100) : 100;

  const repeatCustomersCount = customers.filter((c) => c.totalOrders >= 2).length;
  const repeatRate =
    customers.length > 0 ? Math.round((repeatCustomersCount / customers.length) * 100) : 0;
  const highRiskCustomersCount = customers.filter((c) => c.riskScore >= 50).length;

  const averageOrderValueCents =
    nonCancelled.length > 0 ? Math.round(grossRevenueCents / nonCancelled.length) : 0;

  // Build daily series for chart
  const bucketCount = rangeDays <= 7 ? 7 : rangeDays <= 30 ? 12 : 15;
  const bucketSpan = rangeDays / bucketCount;
  const chartSeries = Array.from({ length: bucketCount }, (_, idx) => {
    const start = new Date(since.getTime() + idx * bucketSpan * 86400_000);
    const end = new Date(since.getTime() + (idx + 1) * bucketSpan * 86400_000);
    const bucketOrders = rangedOrders.filter(
      (o) => o.createdAt >= start && o.createdAt < end && o.status !== "CANCELLED"
    );
    const bucketExpenses = expenses.filter((e) => e.date >= start && e.date < end);
    const rev = bucketOrders
      .filter((o) => o.status !== "RETURNED")
      .reduce((s, o) => s + o.totalCents, 0);
    const prof =
      bucketOrders.reduce((s, o) => s + o.profitCents, 0) -
      bucketExpenses.reduce((s, e) => s + e.amountCents, 0);
    const label = start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return {
      label,
      revenue: Math.round(rev / 100),
      profit: Math.round(prof / 100),
      orders: bucketOrders.length,
    };
  });

  // Channel distribution
  const channelMap = new Map<string, { channel: string; orders: number; revenueCents: number }>();
  for (const o of nonCancelled) {
    const entry = channelMap.get(o.channel) || { channel: o.channel, orders: 0, revenueCents: 0 };
    entry.orders += 1;
    entry.revenueCents += o.totalCents;
    channelMap.set(o.channel, entry);
  }
  const channels = Array.from(channelMap.values()).sort((a, b) => b.revenueCents - a.revenueCents);

  // Status counts for pipeline strip
  const statusCounts: Record<string, number> = {
    PENDING: 0,
    CONFIRMED: 0,
    PACKED: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    RETURNED: 0,
    CANCELLED: 0,
  };
  for (const o of orders) {
    if (statusCounts[o.status] !== undefined) {
      statusCounts[o.status] += 1;
    }
  }

  const lowStockProducts = products.filter((p) => p.stock <= p.lowStockThreshold);

  return NextResponse.json({
    ownerName: ctx.user.name,
    workspace: ctx.workspace,
    kpis: {
      grossRevenueCents,
      grossProfitCents,
      totalExpensesCents,
      adSpendCents,
      netProfitCents,
      roas,
      totalOrders: rangedOrders.length,
      allTimeOrders: orders.length,
      activeOrdersCount,
      deliverySuccessRate,
      repeatRate,
      highRiskCustomersCount,
      averageOrderValueCents,
      totalCustomers: customers.length,
      lowStockCount: lowStockProducts.length,
    },
    chartSeries,
    channels,
    statusCounts,
    lowStockProducts: lowStockProducts.slice(0, 6),
    recentOrders: orders.slice(0, 6),
    recentEvents,
  });
}
