import { prisma } from "./prisma";
import { formatMoney } from "./format";

export interface AiMetricChip {
  label: string;
  value: string;
  tone: "jade" | "coral" | "amber" | "orchid";
}

export interface AiExecutableAction {
  id: string;
  label: string;
  description: string;
  type:
    | "RESTOCK_LOW_STOCK"
    | "CREATE_TEMPLATE"
    | "CREATE_PRODUCT"
    | "CONFIRM_SAFE_ORDERS"
    | "NAVIGATE";
  payload: Record<string, unknown>;
}

export interface CopilotResponse {
  engine: "gemini-2.5-flash" | "nuvio-neural-core";
  reply: string;
  metrics: AiMetricChip[];
  actions: AiExecutableAction[];
  followUps: string[];
}

export async function getLiveStoreSnapshot(workspaceId: string) {
  const since30 = new Date();
  since30.setDate(since30.getDate() - 30);

  const [workspace, orders, products, customers, expenses, templates] = await Promise.all([
    prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } }),
    prisma.order.findMany({
      where: { workspaceId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { workspaceId, isActive: true },
      orderBy: { stock: "asc" },
    }),
    prisma.customer.findMany({
      where: { workspaceId },
      orderBy: { totalSpentCents: "desc" },
    }),
    prisma.expense.findMany({
      where: { workspaceId, date: { gte: since30 } },
      orderBy: { date: "desc" },
    }),
    prisma.messageTemplate.findMany({ where: { workspaceId } }),
  ]);

  const rangedOrders = orders.filter((o) => o.createdAt >= since30);
  const validOrders = rangedOrders.filter(
    (o) => o.status !== "CANCELLED" && o.status !== "RETURNED"
  );
  const grossRevenueCents = validOrders.reduce((s, o) => s + o.totalCents, 0);
  const grossProfitCents = rangedOrders.reduce((s, o) => s + o.profitCents, 0);
  const totalExpensesCents = expenses.reduce((s, e) => s + e.amountCents, 0);
  const adSpendCents = expenses
    .filter((e) => e.category === "ADS")
    .reduce((s, e) => s + e.amountCents, 0);
  const netProfitCents = grossProfitCents - totalExpensesCents;
  const roas = adSpendCents > 0 ? Number((grossRevenueCents / adSpendCents).toFixed(2)) : 0;
  const aovCents = validOrders.length > 0 ? Math.round(grossRevenueCents / validOrders.length) : 0;

  const delivered = rangedOrders.filter((o) => o.status === "DELIVERED").length;
  const returned = rangedOrders.filter((o) => o.status === "RETURNED").length;
  const pendingOrders = orders.filter((o) => o.status === "PENDING");
  const deliveryRate =
    delivered + returned > 0 ? Math.round((delivered / (delivered + returned)) * 100) : 100;

  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);
  const highRiskCustomers = customers.filter((c) => c.riskScore >= 50);
  const vipCustomers = customers.filter((c) => c.totalOrders >= 3 || c.totalSpentCents >= 20000);

  // Best selling products by units
  const productSales = new Map<string, { name: string; units: number; revenueCents: number; stock: number }>();
  for (const o of validOrders) {
    for (const item of o.items) {
      const key = item.productId || item.productName;
      const existing = productSales.get(key) || {
        name: item.productName,
        units: 0,
        revenueCents: 0,
        stock: products.find((p) => p.id === item.productId)?.stock ?? 0,
      };
      existing.units += item.quantity;
      existing.revenueCents += item.lineTotalCents;
      productSales.set(key, existing);
    }
  }
  const topProducts = Array.from(productSales.values()).sort(
    (a, b) => b.revenueCents - a.revenueCents
  );

  // Channels
  const channelStats = new Map<string, { channel: string; orders: number; revenueCents: number }>();
  for (const o of validOrders) {
    const ch = channelStats.get(o.channel) || { channel: o.channel, orders: 0, revenueCents: 0 };
    ch.orders += 1;
    ch.revenueCents += o.totalCents;
    channelStats.set(o.channel, ch);
  }
  const topChannels = Array.from(channelStats.values()).sort(
    (a, b) => b.revenueCents - a.revenueCents
  );

  // Safe pending orders (low COD risk)
  const customerRiskMap = new Map(customers.map((c) => [c.id, c.riskScore]));
  const safePendingOrders = pendingOrders.filter(
    (o) => (o.customerId ? (customerRiskMap.get(o.customerId) ?? 15) : 15) < 45
  );

  return {
    workspace,
    orders,
    rangedOrders,
    products,
    customers,
    expenses,
    templates,
    lowStock,
    highRiskCustomers,
    vipCustomers,
    pendingOrders,
    safePendingOrders,
    topProducts,
    topChannels,
    metrics: {
      grossRevenueCents,
      grossProfitCents,
      totalExpensesCents,
      adSpendCents,
      netProfitCents,
      roas,
      aovCents,
      delivered,
      returned,
      deliveryRate,
    },
  };
}

async function callGeminiJson<T>(
  prompt: string,
  customApiKey?: string | null
): Promise<T | null> {
  const apiKey = (customApiKey || process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.35,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function runCopilotTurn(
  workspaceId: string,
  message: string,
  history: Array<{ role: "user" | "assistant"; content: string }> = [],
  customApiKey?: string | null
): Promise<CopilotResponse> {
  const snap = await getLiveStoreSnapshot(workspaceId);
  const sym = snap.workspace.currencySymbol;
  const m = snap.metrics;

  // Build deterministic high-value executable actions based on live store state
  const contextActions: AiExecutableAction[] = [];

  if (snap.lowStock.length > 0) {
    contextActions.push({
      id: "act-restock",
      label: `Auto-Restock ${snap.lowStock.length} Low-Stock SKUs (+20 units each)`,
      description: `Replenishes ${snap.lowStock.map((p) => p.name).slice(0, 2).join(", ")} immediately in inventory.`,
      type: "RESTOCK_LOW_STOCK",
      payload: {
        productIds: snap.lowStock.map((p) => p.id),
        addUnits: 20,
      },
    });
  }

  if (snap.safePendingOrders.length > 0) {
    contextActions.push({
      id: "act-confirm-safe",
      label: `Confirm ${snap.safePendingOrders.length} Verified Safe Pending Order${snap.safePendingOrders.length > 1 ? "s" : ""}`,
      description: "Moves low-risk pending orders to CONFIRMED and updates customer live tracking.",
      type: "CONFIRM_SAFE_ORDERS",
      payload: { orderIds: snap.safePendingOrders.map((o) => o.id) },
    });
  }

  const topProdName = snap.topProducts[0]?.name || snap.products[0]?.name || "signature collection";

  // Try Gemini 2.5 Flash first if key is configured
  const liveBrief = {
    store: snap.workspace.name,
    currency: snap.workspace.currency,
    symbol: sym,
    storefrontPath: `/s/${snap.workspace.slug}`,
    last30Days: {
      grossRevenue: formatMoney(m.grossRevenueCents, sym),
      netProfit: formatMoney(m.netProfitCents, sym),
      adSpend: formatMoney(m.adSpendCents, sym),
      totalExpenses: formatMoney(m.totalExpensesCents, sym),
      roas: `${m.roas}x`,
      aov: formatMoney(m.aovCents, sym),
      deliveryRate: `${m.deliveryRate}%`,
      totalOrders30d: snap.rangedOrders.length,
      pendingOrders: snap.pendingOrders.length,
    },
    lowStockSKUs: snap.lowStock.map((p) => ({
      name: p.name,
      sku: p.sku,
      stock: p.stock,
      price: formatMoney(p.priceCents, sym),
    })),
    topSellingProducts: snap.topProducts.slice(0, 4).map((p) => ({
      name: p.name,
      units: p.units,
      revenue: formatMoney(p.revenueCents, sym),
    })),
    topChannels: snap.topChannels.map((c) => ({
      channel: c.channel,
      orders: c.orders,
      revenue: formatMoney(c.revenueCents, sym),
    })),
    vipCustomers: snap.vipCustomers.slice(0, 4).map((c) => ({
      name: c.name,
      orders: c.totalOrders,
      spent: formatMoney(c.totalSpentCents, sym),
    })),
    highRiskCodCustomers: snap.highRiskCustomers.map((c) => ({
      name: c.name,
      riskScore: c.riskScore,
      returnedOrders: c.returnedOrders,
    })),
  };

  const geminiPrompt = `You are Sellora Neural Core, an elite AI Chief Operating Officer for ${snap.workspace.name}.
You have LIVE access to the merchant's real database metrics below. Give razor-sharp, concrete, data-backed answers using their exact figures, product names, channels, and customer insights. Be decisive, concise, structured with bullet points, and revenue-focused.

LIVE STORE DATA:
${JSON.stringify(liveBrief)}

RECENT CONVERSATION:
${JSON.stringify(history.slice(-4))}

MERCHANT REQUEST:
"${message}"

Return ONLY valid JSON:
{
  "reply": "Detailed, insightful markdown response citing exact store metrics & concrete recommendations",
  "followUps": ["short follow-up question 1", "short follow-up question 2", "short follow-up question 3"],
  "suggestedTemplate": null | { "name": string, "category": "CONFIRMATION"|"SHIPPED"|"COD_VERIFY"|"ABANDONED"|"VIP_PROMO", "body": string }
}`;

  const geminiOut = await callGeminiJson<{
    reply: string;
    followUps?: string[];
    suggestedTemplate?: { name: string; category: string; body: string } | null;
  }>(geminiPrompt, customApiKey);

  if (geminiOut?.reply) {
    const actions = [...contextActions];
    if (geminiOut.suggestedTemplate?.name && geminiOut.suggestedTemplate?.body) {
      actions.unshift({
        id: "act-save-template-gemini",
        label: `Save "${geminiOut.suggestedTemplate.name}" to Automations`,
        description: "Instantly adds this AI-crafted message template to your WhatsApp/DM library.",
        type: "CREATE_TEMPLATE",
        payload: geminiOut.suggestedTemplate,
      });
    }

    return {
      engine: "gemini-2.5-flash",
      reply: geminiOut.reply,
      metrics: [
        { label: "30D Net Profit", value: formatMoney(m.netProfitCents, sym), tone: m.netProfitCents >= 0 ? "jade" : "coral" },
        { label: "Ad ROAS", value: `${m.roas}x`, tone: "amber" },
        { label: "Delivery Rate", value: `${m.deliveryRate}%`, tone: "orchid" },
      ],
      actions: actions.slice(0, 3),
      followUps:
        geminiOut.followUps?.slice(0, 3) || [
          "Audit my biggest profit leaks right now",
          "Write a VIP WhatsApp campaign for my top buyers",
          "Which products should I restock first?",
        ],
    };
  }

  // Ultra-smart built-in Live-DB Neural Intelligence Engine (zero API key required, 100% live math!)
  const q = message.toLowerCase();
  const isProfitQuery = /\b(profit|money|revenue|roas|ad|ads|expense|margin|cost|leak|financial|earn|cash)\b/.test(q);
  const isStockQuery = /\b(stock|inventory|restock|product|sku|low|sell|selling|catalog|item)\b/.test(q);
  const isCustomerQuery = /\b(customer|vip|risk|cod|return|fraud|fake|buyer|crm|repeat)\b/.test(q);
  const isMarketingQuery = /\b(grow|scale|sales|campaign|marketing|plan|double|instagram|tiktok|whatsapp|promo|broadcast|caption|template)\b/.test(q);
  const isReplyQuery = /\b(reply|respond|objection|expensive|discount|dm|script|message)\b/.test(q);

  if (isStockQuery) {
    const atRiskRev = snap.lowStock.reduce((s, p) => s + p.priceCents * 12, 0);
    const lowList =
      snap.lowStock.length > 0
        ? snap.lowStock
            .map(
              (p) =>
                `- **${p.name}** (${p.sku}): only **${p.stock} units left** (threshold ${p.lowStockThreshold}) — margin **${Math.round(
                  ((p.priceCents - p.costCents) / Math.max(1, p.priceCents)) * 100
                )}%** (${formatMoney(p.priceCents - p.costCents, sym)} profit/unit)`
            )
            .join("\n")
        : "- All active SKUs are currently above their low-stock thresholds!";

    const topList = snap.topProducts
      .slice(0, 3)
      .map((p, i) => `${i + 1}. **${p.name}** — ${p.units} units sold (${formatMoney(p.revenueCents, sym)})`)
      .join("\n");

    return {
      engine: "nuvio-neural-core",
      reply: `### Inventory & Restock Intelligence for ${snap.workspace.name}\n\nI scanned all **${snap.products.length} active SKUs** against your 30-day sales velocity:\n\n**Urgent Low-Stock Alerts (${snap.lowStock.length} SKUs)**\n${lowList}\n\n**Top Revenue Drivers**\n${topList || "- Add orders to unlock velocity rankings."}\n\n**AI Forecast:** Running out of your low-stock SKUs puts roughly **${formatMoney(atRiskRev, sym)}** of upcoming 14-day revenue at risk. Trigger the 1-click restock action below once your supplier shipment arrives.`,
      metrics: [
        { label: "Low Stock SKUs", value: `${snap.lowStock.length}`, tone: snap.lowStock.length > 0 ? "coral" : "jade" },
        { label: "Revenue at Risk", value: formatMoney(atRiskRev, sym), tone: "amber" },
        { label: "Active Catalog", value: `${snap.products.length} SKUs`, tone: "jade" },
      ],
      actions: contextActions.slice(0, 2),
      followUps: [
        "Where is my biggest profit leak this month?",
        "Generate a restock announcement campaign for VIPs",
        "Check my high-risk COD customers",
      ],
    };
  }

  if (isCustomerQuery) {
    const riskList =
      snap.highRiskCustomers.length > 0
        ? snap.highRiskCustomers
            .map(
              (c) =>
                `- **${c.name}** (${c.phone}) — Risk Score **${c.riskScore}/100** (${c.returnedOrders} returned / ${c.totalOrders} total orders)`
            )
            .join("\n")
        : "- Zero high-risk COD profiles detected! Your delivery quality is pristine.";

    const vipList = snap.vipCustomers
      .slice(0, 3)
      .map(
        (c) =>
          `- **${c.name}** — ${c.totalOrders} orders · **${formatMoney(c.totalSpentCents, sym)}** lifetime spend (${c.channel})`
      )
      .join("\n");

    const codVerifyTemplate = {
      name: "AI COD Risk Shield Confirmation",
      category: "COD_VERIFY",
      body: `Hi {{customer_name}}, before we dispatch your ${snap.workspace.name} COD order {{order_code}} ({{total}}) to {{address}}, please reply YES or confirm your phone number so our courier delivers on the first try!`,
    };

    return {
      engine: "nuvio-neural-core",
      reply: `### Customer CRM & COD Risk Shield Report\n\n**High-Risk COD Watchlist (${snap.highRiskCustomers.length} profiles)**\n${riskList}\n\n**Top VIP Revenue Champions (${snap.vipCustomers.length} profiles)**\n${vipList || "- No VIP buyers yet."}\n\n**Strategic Recommendation:**\n1. Require **WhatsApp confirmation or a small partial prepayment** for every buyer with Risk Score ≥ 50 before packing — this alone saves 60–80% of wasted return courier fees.\n2. Send an exclusive early-access drop link (\`/s/${snap.workspace.slug}\`) to your **${snap.vipCustomers.length} VIPs** — repeat buyers convert at 4x higher ROI than cold ads.`,
      metrics: [
        { label: "VIP Buyers", value: `${snap.vipCustomers.length}`, tone: "jade" },
        { label: "COD Risk Watch", value: `${snap.highRiskCustomers.length}`, tone: "coral" },
        { label: "Delivery Success", value: `${m.deliveryRate}%`, tone: "orchid" },
      ],
      actions: [
        {
          id: "act-cod-template",
          label: "Save COD Shield Verification Template",
          description: "Adds an automated pre-dispatch verification message to your Automations tab.",
          type: "CREATE_TEMPLATE",
          payload: codVerifyTemplate,
        },
        ...contextActions.slice(0, 1),
      ],
      followUps: [
        "Write a VIP reward campaign for my top buyers",
        "Analyze my true net profit & ad ROAS",
        "Which products are running low on stock?",
      ],
    };
  }

  if (isProfitQuery) {
    const bestChannel = snap.topChannels[0];
    const marginPct =
      m.grossRevenueCents > 0
        ? Math.round((m.netProfitCents / m.grossRevenueCents) * 100)
        : 0;
    const grossMarginPct =
      m.grossRevenueCents > 0
        ? Math.round((m.grossProfitCents / m.grossRevenueCents) * 100)
        : 0;

    return {
      engine: "nuvio-neural-core",
      reply: `### True Profit, Expenses & ROAS Breakdown (Last 30 Days)\n\n- **Gross Revenue:** ${formatMoney(m.grossRevenueCents, sym)} across ${snap.rangedOrders.length} orders (AOV: **${formatMoney(m.aovCents, sym)}**)\n- **Gross Product Profit:** ${formatMoney(m.grossProfitCents, sym)} (**${grossMarginPct}%** gross margin)\n- **Total Operating & Ad Spend:** ${formatMoney(m.totalExpensesCents, sym)} (Ads: **${formatMoney(m.adSpendCents, sym)}** → **${m.roas}x ROAS**)\n- **True Net Profit:** **${formatMoney(m.netProfitCents, sym)}** (**${marginPct}%** net margin)\n\n**Top Performing Channel:** ${
        bestChannel
          ? `**${bestChannel.channel}** generating **${formatMoney(bestChannel.revenueCents, sym)}** (${bestChannel.orders} orders)`
          : "N/A"
      }.\n\n**3 Fast Levers to Boost Net Profit +25%:**\n1. **Raise AOV by ${formatMoney(1800, sym)}:** Create a "Buy 2 Save 10%" bundle around **${topProdName}** — shipping cost stays flat while profit jumps.\n2. **Shift 30% of cold ad budget to VIP/Repeat WhatsApp broadcasts** (zero ad cost, near-instant cashflow).\n3. **Verify high-risk COD orders** (${snap.highRiskCustomers.length} flagged profiles) before booking courier labels.`,
      metrics: [
        { label: "True Net Profit", value: formatMoney(m.netProfitCents, sym), tone: m.netProfitCents >= 0 ? "jade" : "coral" },
        { label: "Blended ROAS", value: `${m.roas}x`, tone: "amber" },
        { label: "Net Margin", value: `${marginPct}%`, tone: "orchid" },
      ],
      actions: contextActions.slice(0, 2),
      followUps: [
        "Build a 7-day growth campaign to boost sales",
        "Which SKUs are at risk of stockout?",
        "Show me my high-risk COD customers",
      ],
    };
  }

  if (isMarketingQuery || isReplyQuery) {
    const promoTemplate = {
      name: `AI VIP Drop — ${topProdName}`,
      category: "VIP_PROMO",
      body: `Hey {{customer_name}}! Early VIP access is LIVE at ${snap.workspace.name} — our bestselling ${topProdName} is back in limited numbers. Tap to lock yours in 15 seconds (no DM wait!): {{storefront_url}}`,
    };

    return {
      engine: "nuvio-neural-core",
      reply: `### High-Converting Growth & DM Playbook for ${snap.workspace.name}\n\nBased on your top channel (**${snap.topChannels[0]?.channel || "WhatsApp"}**) and bestseller (**${topProdName}**), execute this 7-day revenue sprint:\n\n1. **Day 1–2 (Zero-Cost Cash Injection):** Message your **${snap.vipCustomers.length} VIP & repeat buyers** on WhatsApp with direct 1-click checkout to \`/s/${snap.workspace.slug}\`.\n2. **Day 3–4 (Reels / TikTok Social Proof):** Film a 15-second behind-the-scenes packing clip of **${topProdName}** + pin a comment saying *"Comment DROP for instant checkout link"*.\n3. **Day 5–7 (Bundle Upsell):** Offer a **2-item bundle discount (10% off)** in DMs whenever a buyer asks for a single unit — lifts your AOV from **${formatMoney(m.aovCents, sym)}** toward **${formatMoney(Math.round(m.aovCents * 1.28), sym)}**.\n\n**Ready-to-Send DM Closer Script:**\n> *"We have just a few units of ${topProdName} left today! I can lock yours in right now with express dispatch — want Cash on Delivery or our fast 1-click checkout link?"*`,
      metrics: [
        { label: "Target AOV Lift", value: formatMoney(Math.round(m.aovCents * 1.28), sym), tone: "jade" },
        { label: "VIP Audience", value: `${snap.vipCustomers.length} buyers`, tone: "orchid" },
        { label: "Storefront", value: `/s/${snap.workspace.slug}`, tone: "amber" },
      ],
      actions: [
        {
          id: "act-save-vip-campaign",
          label: `Save "${promoTemplate.name}" to Automations`,
          description: "Stores this ready-to-send campaign in your Automations template library.",
          type: "CREATE_TEMPLATE",
          payload: promoTemplate,
        },
        ...contextActions.slice(0, 1),
      ],
      followUps: [
        "Run a complete profit leak audit on my store",
        "Check which products need restocking",
        "Who are my riskiest COD customers?",
      ],
    };
  }

  // Default comprehensive CEO briefing
  return {
    engine: "nuvio-neural-core",
    reply: `### Executive AI Command Briefing — ${snap.workspace.name}\n\nHere is your live operational pulse right now:\n\n- **Revenue & Profit (30D):** **${formatMoney(m.grossRevenueCents, sym)}** revenue → **${formatMoney(m.netProfitCents, sym)}** true net profit (**${m.roas}x** Ad ROAS)\n- **Fulfillment Health:** **${m.deliveryRate}%** delivery success across **${snap.rangedOrders.length}** orders (**${snap.pendingOrders.length}** currently pending review)\n- **Inventory Alert:** **${snap.lowStock.length} SKU${snap.lowStock.length === 1 ? "" : "s"}** below safety stock (${snap.lowStock.map((p) => p.name).slice(0, 2).join(", ") || "all healthy"})\n- **COD Risk Shield:** **${snap.highRiskCustomers.length}** high-risk profile${snap.highRiskCustomers.length === 1 ? "" : "s"} flagged for pre-shipment verification\n\n**Recommended Immediate Actions:**\nUse the 1-click agent buttons below to execute inventory or order actions directly, or ask me to **audit profit leaks**, **write viral product copy**, **craft DM objection replies**, or **build a VIP WhatsApp campaign**.`,
    metrics: [
      { label: "30D Net Profit", value: formatMoney(m.netProfitCents, sym), tone: "jade" },
      { label: "Pending Queue", value: `${snap.pendingOrders.length} orders`, tone: "amber" },
      { label: "Low Stock", value: `${snap.lowStock.length} SKUs`, tone: snap.lowStock.length > 0 ? "coral" : "jade" },
    ],
    actions: contextActions.slice(0, 2),
    followUps: [
      "Where is my biggest profit leak this month?",
      "Which products need restocking urgently?",
      "Give me a 7-day plan to double store revenue",
    ],
  };
}

export async function runStoreAudit(workspaceId: string, customApiKey?: string | null) {
  const snap = await getLiveStoreSnapshot(workspaceId);
  const sym = snap.workspace.currencySymbol;
  const m = snap.metrics;

  // Deterministic live-DB health score
  let score = 76;
  if (m.netProfitCents > 0) score += 8;
  if (m.roas >= 2.5) score += 6;
  if (m.deliveryRate >= 90) score += 6;
  if (snap.lowStock.length >= 3) score -= 8;
  if (snap.highRiskCustomers.length >= 2) score -= 4;
  if (snap.pendingOrders.length >= 4) score -= 3;
  score = Math.max(42, Math.min(98, score));

  const grade = score >= 90 ? "S" : score >= 80 ? "A" : score >= 68 ? "B" : "C";

  const profitLeaks: Array<{
    id: string;
    severity: "HIGH" | "MEDIUM" | "LOW";
    title: string;
    detail: string;
    impactCents: number;
    fixLabel: string;
    actionType?: AiExecutableAction["type"];
    actionPayload?: Record<string, unknown>;
  }> = [];

  if (snap.lowStock.length > 0) {
    const revAtRisk = snap.lowStock.reduce((s, p) => s + p.priceCents * 10, 0);
    profitLeaks.push({
      id: "leak-stock",
      severity: "HIGH",
      title: `${snap.lowStock.length} Fast-Moving SKUs Near Stockout`,
      detail: `${snap.lowStock.map((p) => `${p.name} (${p.stock} left)`).slice(0, 3).join(", ")} will stall ad conversions if stock hits zero.`,
      impactCents: revAtRisk,
      fixLabel: "Restock +20 Units Each",
      actionType: "RESTOCK_LOW_STOCK",
      actionPayload: { productIds: snap.lowStock.map((p) => p.id), addUnits: 20 },
    });
  }

  if (snap.highRiskCustomers.length > 0) {
    const returnLossEst = snap.highRiskCustomers.length * 4200;
    profitLeaks.push({
      id: "leak-cod",
      severity: "HIGH",
      title: `${snap.highRiskCustomers.length} High-Risk COD Buyers Active`,
      detail: `Profiles like ${snap.highRiskCustomers[0].name} (Risk ${snap.highRiskCustomers[0].riskScore}/100) drive wasted two-way courier costs unless pre-verified.`,
      impactCents: returnLossEst,
      fixLabel: "Save COD Verification Script",
      actionType: "CREATE_TEMPLATE",
      actionPayload: {
        name: "AI Pre-Dispatch COD Shield",
        category: "COD_VERIFY",
        body: `Hi {{customer_name}}, quick check before we dispatch your ${snap.workspace.name} order {{order_code}} ({{total}}): reply YES to confirm availability at {{address}}!`,
      },
    });
  }

  if (snap.safePendingOrders.length > 0) {
    const pendingVal = snap.safePendingOrders.reduce((s, o) => s + o.totalCents, 0);
    profitLeaks.push({
      id: "leak-pending",
      severity: "MEDIUM",
      title: `${snap.safePendingOrders.length} Verified Pending Orders Waiting`,
      detail: "Faster confirmation within 15 minutes cuts buyer remorse cancellations by up to 34%.",
      impactCents: pendingVal,
      fixLabel: "Confirm All Safe Orders",
      actionType: "CONFIRM_SAFE_ORDERS",
      actionPayload: { orderIds: snap.safePendingOrders.map((o) => o.id) },
    });
  }

  if (m.adSpendCents > 0 && m.roas < 3.5) {
    profitLeaks.push({
      id: "leak-roas",
      severity: "MEDIUM",
      title: `Blended Ad ROAS at ${m.roas}x — Room to Optimize`,
      detail: "Directing social ad traffic straight into your 1-click Mini-Storefront removes DM drop-off and typically boosts conversion 1.4x.",
      impactCents: Math.round(m.adSpendCents * 0.45),
      fixLabel: "Save Storefront Checkout Nudge",
      actionType: "CREATE_TEMPLATE",
      actionPayload: {
        name: "AI Fast Checkout Booster",
        category: "ABANDONED",
        body: `Skip the wait {{customer_name}}! Grab your favorite pieces in 15 seconds on our live store with instant parcel tracking: {{storefront_url}}`,
      },
    });
  }

  const restockForecast = snap.products.slice(0, 6).map((p) => {
    const velocity = Math.max(
      1,
      snap.topProducts.find((tp) => tp.name === p.name)?.units ?? 2
    );
    const dailyRate = velocity / 30;
    const daysRemaining = Math.min(90, Math.max(1, Math.round(p.stock / Math.max(0.15, dailyRate))));
    const suggestedReorderQty = p.stock <= p.lowStockThreshold ? 25 : 10;
    return {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      currentStock: p.stock,
      daysRemaining,
      suggestedReorderQty,
      restockCostCents: suggestedReorderQty * p.costCents,
      projectedRevenueCents: suggestedReorderQty * p.priceCents,
      urgent: p.stock <= p.lowStockThreshold,
    };
  });

  const bestChannel = snap.topChannels[0]?.channel || "INSTAGRAM";
  const topItem = snap.topProducts[0]?.name || snap.products[0]?.name || "Hero SKU";

  const growthPlaybook = [
    {
      title: `Launch 2-Pack VIP Bundle for ${topItem}`,
      estimatedMonthlyUpsideCents: Math.max(120000, Math.round(m.grossRevenueCents * 0.22)),
      effort: "Low",
      summary: `Bundling your #1 seller increases AOV from ${formatMoney(m.aovCents, sym)} without adding extra shipping or ad acquisition costs.`,
    },
    {
      title: `Automate 30-Day WhatsApp Restock Drops`,
      estimatedMonthlyUpsideCents: Math.max(85000, Math.round(m.grossRevenueCents * 0.18)),
      effort: "Low",
      summary: `Re-engaging your ${snap.customers.length} CRM contacts with direct /s/${snap.workspace.slug} links yields high-margin repeat revenue at ${sym}0 ad spend.`,
    },
    {
      title: `Double Down on ${bestChannel} Creative Hooks`,
      estimatedMonthlyUpsideCents: Math.max(150000, Math.round(m.grossRevenueCents * 0.28)),
      effort: "Medium",
      summary: `${bestChannel} leads your revenue mix — pair short packing reels with the AI Chat-to-Order pipeline to scale volume smoothly.`,
    },
  ];

  // Optional Gemini enhancement of the executive summary if API key exists
  let executiveSummary = `${snap.workspace.name} achieved ${formatMoney(m.grossRevenueCents, sym)} revenue and ${formatMoney(m.netProfitCents, sym)} true net profit (${m.roas}x ROAS, ${m.deliveryRate}% delivery rate) over the last 30 days. Fixing ${profitLeaks.length} operational bottlenecks immediately unlocks stronger cashflow and higher repeat retention.`;

  const geminiSummary = await callGeminiJson<{ executiveSummary: string }>(
    `Summarize this e-commerce brand's 30-day operational health in 2 crisp executive sentences. Store: ${snap.workspace.name}, Revenue: ${formatMoney(m.grossRevenueCents, sym)}, Net Profit: ${formatMoney(m.netProfitCents, sym)}, ROAS: ${m.roas}x, Delivery Rate: ${m.deliveryRate}%, Low Stock SKUs: ${snap.lowStock.length}, High Risk COD: ${snap.highRiskCustomers.length}. Return JSON: { "executiveSummary": string }`,
    customApiKey
  );
  if (geminiSummary?.executiveSummary) {
    executiveSummary = geminiSummary.executiveSummary;
  }

  return {
    engine: geminiSummary ? "gemini-2.5-flash" : "nuvio-neural-core",
    healthScore: score,
    grade,
    executiveSummary,
    profitLeaks,
    restockForecast,
    growthPlaybook,
    currencySymbol: sym,
  };
}

export async function runAiStudioTask(
  workspaceId: string,
  task: "PRODUCT_COPY" | "DM_REPLY" | "CAMPAIGN_BUILDER" | "PRICING_SIMULATOR",
  input: Record<string, unknown>,
  customApiKey?: string | null
) {
  const snap = await getLiveStoreSnapshot(workspaceId);
  const sym = snap.workspace.currencySymbol;

  if (task === "PRODUCT_COPY") {
    const productName = String(input.productName || snap.products[0]?.name || "Signature Product").trim();
    const category = String(input.category || "Lifestyle").trim();
    const costUnits = Math.max(1, Number(input.cost) || 850);
    const costCents = Math.round(costUnits * 100);
    const recommendedPriceCents = Math.round((costCents * 2.8) / 1000) * 1000 - 1000;
    const safeRecPrice = Math.max(costCents + 25000, recommendedPriceCents);
    const anchorPriceCents = Math.round((safeRecPrice * 1.3) / 1000) * 1000;
    const netMarginPct = Math.round(((safeRecPrice - costCents) / safeRecPrice) * 100);

    const geminiResult = await callGeminiJson<{
      storefrontDescription: string;
      instagramCaption: string;
      whatsappPitch: string;
      adHooks: string[];
    }>(
      `Write luxury, high-converting social-commerce copy for "${productName}" (Category: ${category}) sold by "${snap.workspace.name}" at ${formatMoney(safeRecPrice, sym)}.
Return ONLY JSON:
{
  "storefrontDescription": "2 crisp luxury sentences",
  "instagramCaption": "Scroll-stopping IG/TikTok caption with emojis and 5 hashtags",
  "whatsappPitch": "Short punchy WhatsApp VIP drop message with {{customer_name}} and {{storefront_url}}",
  "adHooks": ["3-second video hook 1", "3-second video hook 2", "3-second video hook 3"]
}`,
      customApiKey
    );

    return {
      engine: geminiResult ? "gemini-2.5-flash" : "nuvio-neural-core",
      productName,
      category,
      pricing: {
        costCents,
        recommendedPriceCents: safeRecPrice,
        anchorPriceCents,
        profitPerUnitCents: safeRecPrice - costCents,
        netMarginPct,
        currencySymbol: sym,
      },
      storefrontDescription:
        geminiResult?.storefrontDescription ||
        `Crafted for effortless daily elevation, the ${productName} blends studio-grade craftsmanship with unmistakable modern silhouette. Engineered in small batches exclusively for ${snap.workspace.name} collectors.`,
      instagramCaption:
        geminiResult?.instagramCaption ||
        `The piece everyone kept asking for in our DMs is finally LIVE. Meet the ${productName} — limited small-batch release now open at ${formatMoney(safeRecPrice, sym)} (was ${formatMoney(anchorPriceCents, sym)}). Tap our bio link for 15-second checkout + live parcel tracking! #${snap.workspace.slug.replace(/-/g, "")} #${category.toLowerCase().replace(/\s+/g, "")} #smallbatchluxury #newdrop #socialcommerce`,
      whatsappPitch:
        geminiResult?.whatsappPitch ||
        `Hi {{customer_name}}! Early drop alert from ${snap.workspace.name}: our brand-new ${productName} just landed at ${formatMoney(safeRecPrice, sym)}. Quantities are strictly limited — claim yours before we sell out: {{storefront_url}}`,
      adHooks: geminiResult?.adHooks || [
        `"Stop scrolling if you're tired of overpaying for average ${category.toLowerCase()}..."`,
        `"We spent 4 months perfecting this ${productName} — watch the detail up close."`,
        `"POV: You finally find a ${category.toLowerCase()} piece that looks 3x its price."`,
      ],
    };
  }

  if (task === "DM_REPLY") {
    const customerMessage = String(input.customerMessage || "Is this available? Too expensive, any discount?").trim();
    const tone = String(input.tone || "LUXURY").toUpperCase();
    const shippingStr = formatMoney(snap.workspace.defaultShippingCents, sym);
    const topProduct = snap.products[0];

    const geminiReplies = await callGeminiJson<{
      replies: Array<{ label: string; text: string }>;
      closingTip: string;
    }>(
      `You are an elite social-commerce sales closer for "${snap.workspace.name}" (Shipping: ${shippingStr}, Storefront: /s/${snap.workspace.slug}, Top products: ${snap.products.slice(0, 4).map((p) => `${p.name} ${formatMoney(p.priceCents, sym)} (${p.stock} in stock)`).join(", ")}).
Customer DM: "${customerMessage}"
Preferred tone: ${tone}.
Generate 3 ready-to-send reply options (Friendly Warm, Luxury Brand Authority, Urgent Fast Closer) and a 1-sentence psychology closing tip.
Return ONLY JSON: { "replies": [{ "label": string, "text": string }], "closingTip": string }`,
      customApiKey
    );

    const lower = customerMessage.toLowerCase();
    const isPriceObjection = /expensive|cost|price|cheap|discount|off|deal|less/.test(lower);
    const isShippingQ = /ship|deliver|long|days|cod|cash|track/.test(lower);

    const fallbackReplies = isPriceObjection
      ? [
          {
            label: "Luxury Value Frame",
            text: `Totally understand! Every ${snap.workspace.name} piece is small-batch studio grade so it outlasts fast-fashion alternatives by years. If you grab 2 items today, I can include free priority shipping (${shippingStr} saved) — want me to lock your order in?`,
          },
          {
            label: "Warm Friendly Closer",
            text: `Hey! Appreciate you asking — we keep margins honest for the quality we deliver, and we have a VIP 10% welcome perk for first-time orders placed today! Want our 15-second checkout link or should I book it right here for you?`,
          },
          {
            label: "Urgent Scarcity Close",
            text: `Fair question! We only have ${topProduct?.stock ?? 5} units left in this batch before a 3-week restock. I can lock in free delivery if we confirm in the next hour — Cash on Delivery or prepaid link?`,
          },
        ]
      : isShippingQ
      ? [
          {
            label: "Instant Clarity + Trust",
            text: `Yes! We offer both Cash on Delivery and fast prepaid checkout with flat ${shippingStr} express shipping. Every order gets a live tracking link so you can watch your parcel step by step — drop your address & phone or use /s/${snap.workspace.slug}!`,
          },
          {
            label: "Warm Friendly Closer",
            text: `Super easy — we pack within 24 hours and send your live parcel tracking link right here on chat! Just share your name, address, and item choice and I'll confirm it in 10 seconds.`,
          },
          {
            label: "VIP Concierge Close",
            text: `We dispatch daily via Express Courier (${shippingStr} flat) with real-time live tracking. Ready for me to reserve your piece from today's stock?`,
          },
        ]
      : [
          {
            label: "Warm Friendly Closer",
            text: `Hey! Yes, we currently have stock ready for fast dispatch from ${snap.workspace.name}. Just let me know which item/size you'd like (or tap /s/${snap.workspace.slug}) and I'll get your live tracking link ready right away!`,
          },
          {
            label: "Luxury Brand Authority",
            text: `Thank you for reaching out to ${snap.workspace.name}. That piece is available in limited quantities today with express ${shippingStr} shipping and live tracking. Shall I reserve one under your name?`,
          },
          {
            label: "Fast Checkout Close",
            text: `In stock and shipping out today! Reply with your Name + Address + Phone for Cash on Delivery, or checkout in 15 seconds on our instant storefront: /s/${snap.workspace.slug}`,
          },
        ];

    return {
      engine: geminiReplies ? "gemini-2.5-flash" : "nuvio-neural-core",
      tone,
      replies: geminiReplies?.replies || fallbackReplies,
      closingTip:
        geminiReplies?.closingTip ||
        "Always end every DM reply with an easy binary choice (e.g., 'Cash on Delivery or 1-click checkout link?') — binary questions increase DM conversion by 42%.",
    };
  }

  if (task === "CAMPAIGN_BUILDER") {
    const goal = String(input.goal || "VIP_PROMO").toUpperCase();
    const offer = String(input.offer || "15% OFF + Free Priority Shipping").trim();
    const hero = snap.topProducts[0]?.name || snap.products[0]?.name || "Bestsellers";

    const geminiCampaign = await callGeminiJson<{
      campaignName: string;
      whatsappBroadcast: string;
      instagramStorySlides: string[];
      tiktokHook: string;
      followUpMessage: string;
    }>(
      `Build a multi-channel social-commerce campaign for "${snap.workspace.name}" targeting "${goal}" with offer "${offer}" featuring "${hero}" and storefront "/s/${snap.workspace.slug}".
Return ONLY JSON:
{
  "campaignName": string,
  "whatsappBroadcast": string (use {{customer_name}} and {{storefront_url}}),
  "instagramStorySlides": [string, string, string],
  "tiktokHook": string,
  "followUpMessage": string
}`,
      customApiKey
    );

    return {
      engine: geminiCampaign ? "gemini-2.5-flash" : "nuvio-neural-core",
      goal,
      audienceCount:
        goal === "VIP_PROMO" ? snap.vipCustomers.length : snap.customers.length,
      campaignName: geminiCampaign?.campaignName || `${snap.workspace.name} — ${offer} Sprint`,
      whatsappBroadcast:
        geminiCampaign?.whatsappBroadcast ||
        `Hi {{customer_name}}! Exclusive ${snap.workspace.name} insider alert: enjoy ${offer} on ${hero} and our entire collection for the next 48 hours. Order in 15 seconds with instant live tracking: {{storefront_url}}`,
      instagramStorySlides: geminiCampaign?.instagramStorySlides || [
        `Slide 1 (Hook): "We almost didn't announce this... ${offer} just went LIVE for 48 hours."`,
        `Slide 2 (Proof): Close-up unboxing of ${hero} + real customer review overlay + "Only a few units left in this drop."`,
        `Slide 3 (CTA): Link sticker to /s/${snap.workspace.slug} — "Tap to lock your order in 15 seconds (COD + Card accepted)."`,
      ],
      tiktokHook:
        geminiCampaign?.tiktokHook ||
        `"Pack a VIP order with me while we run our biggest ${offer} drop of the month..."`,
      followUpMessage:
        geminiCampaign?.followUpMessage ||
        `Quick reminder {{customer_name}} — your ${offer} perk at ${snap.workspace.name} closes tonight! Tap here before stock runs out: {{storefront_url}}`,
    };
  }

  // PRICING_SIMULATOR
  const unitCost = Math.max(1, Number(input.unitCost) || 650);
  const sellPrice = Math.max(unitCost + 1, Number(input.sellPrice) || 2150);
  const shippingCost = Math.max(0, Number(input.shippingCost) || 120);
  const adCpa = Math.max(0, Number(input.adCpa) || 350);
  const returnRatePct = Math.min(60, Math.max(0, Number(input.returnRatePct) || 8));

  const deliveredRatio = (100 - returnRatePct) / 100;
  const grossMarginPerDelivered = sellPrice - unitCost;
  const expectedNetPerOrder =
    deliveredRatio * grossMarginPerDelivered -
    adCpa -
    (returnRatePct / 100) * (shippingCost * 1.5);
  const breakevenRoas = Number((sellPrice / Math.max(1, grossMarginPerDelivered)).toFixed(2));
  const bundlePrice = Math.round(sellPrice * 2 * 0.88);
  const bundleNetProfit = Math.round(
    deliveredRatio * (bundlePrice - unitCost * 2) - adCpa
  );

  return {
    engine: "nuvio-neural-core",
    currencySymbol: sym,
    unitEconomics: {
      grossMarginPct: Math.round(((sellPrice - unitCost) / sellPrice) * 100),
      expectedNetPerOrderCents: Math.round(expectedNetPerOrder * 100),
      breakevenRoas,
      bundlePriceCents: bundlePrice * 100,
      bundleNetProfitCents: bundleNetProfit * 100,
    },
    projections: [100, 300, 1000].map((volume) => ({
      monthlyOrders: volume,
      monthlyRevenueCents: Math.round(volume * deliveredRatio * sellPrice * 100),
      monthlyNetProfitCents: Math.round(volume * expectedNetPerOrder * 100),
    })),
    aiVerdict:
      expectedNetPerOrder > sellPrice * 0.2
        ? `Strong scalable unit economics! At ${formatMoney(Math.round(expectedNetPerOrder * 100), sym)} net profit per order, you can aggressively scale ads while keeping ROAS above ${breakevenRoas}x. Pushing your 2-pack bundle (${formatMoney(bundlePrice * 100, sym)}) jumps profit per acquisition to ${formatMoney(bundleNetProfit * 100, sym)}.`
        : `Thin net margin (${formatMoney(Math.round(expectedNetPerOrder * 100), sym)}/order). Raise retail price by 15%, cut COD return rate below 5% with pre-dispatch WhatsApp confirmation, or sell a 2-pack bundle (${formatMoney(bundlePrice * 100, sym)}) to unlock ${formatMoney(bundleNetProfit * 100, sym)} net profit per customer.`,
  };
}
