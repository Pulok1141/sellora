import { PrismaClient, type Customer, type Product } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(days: number, hoursOffset = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - hoursOffset);
  return d;
}

async function main() {
  console.log("Seeding Nuvio Commerce OS database...");

  const existingUser = await prisma.user.findUnique({
    where: { email: "demo@nuvio.app" },
  });

  if (existingUser) {
    console.log("Demo workspace already seeded. Skipping duplicate seed.");
    return;
  }

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const workspace = await prisma.workspace.create({
    data: {
      name: "Mahmudul Hasan Pulok",
      slug: "mahmudul-hasan-pulok",
      tagline: "Curated Luxury Streetwear, Skincare & Lifestyle Essentials",
      currency: "BDT",
      currencySymbol: "৳",
      defaultShippingCents: 12000,
      brandColor: "#14F1C9",
      whatsappPhone: "+8801711002233",
      instagramHandle: "@mahmudul.hasan.pulok",
      invoiceFooter:
        "Thank you for choosing Mahmudul Hasan Pulok! Scan or open your tracking link anytime for live delivery updates.",
      plan: "GROWTH",
      monthlyOrderLimit: 2000,
    },
  });

  await prisma.user.create({
    data: {
      email: "demo@nuvio.app",
      passwordHash,
      name: "Mahmudul Hasan Pulok",
      role: "OWNER",
      workspaceId: workspace.id,
    },
  });

  const productData = [
    {
      name: "Aurora Silk Oversized Hoodie",
      sku: "LUM-HD-001",
      category: "Streetwear",
      variant: "Obsidian Jade / L",
      costCents: 95000,
      priceCents: 265000,
      stock: 28,
      lowStockThreshold: 8,
      accentHex: "#14F1C9",
      imageUrl: "/images/hoodie.jpg",
      description: "420gsm heavyweight brushed cotton-silk blend with matte metal aglets.",
    },
    {
      name: "Solaris Glow Peptide Serum",
      sku: "LUM-SK-002",
      category: "Skincare",
      variant: "30ml Glass Dropper",
      costCents: 52000,
      priceCents: 165000,
      stock: 4,
      lowStockThreshold: 10,
      accentHex: "#FF6B4A",
      imageUrl: "/images/serum.jpg",
      description: "Triple-peptide niacinamide radiance formula crafted for glass-skin finish.",
    },
    {
      name: "Velvet Linen Resort Shirt",
      sku: "LUM-SH-003",
      category: "Apparel",
      variant: "Warm Sand / M",
      costCents: 78000,
      priceCents: 215000,
      stock: 19,
      lowStockThreshold: 6,
      accentHex: "#FFB84D",
      imageUrl: "/images/shirt.jpg",
      description: "Breathable coastal Belgian linen tailored for effortless drape.",
    },
    {
      name: "Obsidian Matte MagSafe Wallet",
      sku: "LUM-AC-004",
      category: "Accessories",
      variant: "Carbon Black",
      costCents: 42000,
      priceCents: 135000,
      stock: 3,
      lowStockThreshold: 8,
      accentHex: "#C084FC",
      imageUrl: "/images/wallet.jpg",
      description: "Full-grain Italian calfskin with RFID shielding and ultra-strong neodymium hold.",
    },
    {
      name: "Noir Amber Soy Candle",
      sku: "LUM-HM-005",
      category: "Lifestyle",
      variant: "280g Smoked Vessel",
      costCents: 36000,
      priceCents: 119000,
      stock: 42,
      lowStockThreshold: 10,
      accentHex: "#F59E0B",
      imageUrl: "/images/candle.jpg",
      description: "Hand-poured bergamot, smoked cedarwood, and golden amber notes (55h burn).",
    },
    {
      name: "AeroTech Minimalist Crossbody",
      sku: "LUM-BG-006",
      category: "Accessories",
      variant: "Deep Teal",
      costCents: 89000,
      priceCents: 249000,
      stock: 14,
      lowStockThreshold: 5,
      accentHex: "#06B6D4",
      imageUrl: "/images/crossbody.jpg",
      description: "Waterproof ballistic nylon sling with magnetic fidlock clasp and quick-access sleeve.",
    },
    {
      name: "Botanical Cloud Lip Tint Trio",
      sku: "LUM-SK-007",
      category: "Skincare",
      variant: "Coral / Rose / Fig",
      costCents: 41000,
      priceCents: 145000,
      stock: 5,
      lowStockThreshold: 8,
      accentHex: "#FB7185",
      imageUrl: "/images/liptint.jpg",
      description: "Hydrating squalane velvet tint set in our top three viral shades.",
    },
    {
      name: "Sculpted Merino Beanie",
      sku: "LUM-AC-008",
      category: "Streetwear",
      variant: "Charcoal Mist",
      costCents: 32000,
      priceCents: 99000,
      stock: 31,
      lowStockThreshold: 6,
      accentHex: "#38BDF8",
      imageUrl: "/images/beanie.jpg",
      description: "Fine-gauge Australian merino wool with double-ribbed crown fit.",
    },
  ];

  const products: Product[] = [];
  for (const item of productData) {
    products.push(
      await prisma.product.create({
        data: { ...item, workspaceId: workspace.id },
      })
    );
  }

  const customerData = [
    {
      name: "Maya Lin",
      phone: "+1 415-890-2341",
      email: "maya.lin@example.com",
      address: "428 Valencia St, Apt 4B",
      city: "San Francisco",
      channel: "INSTAGRAM",
      tags: "VIP,Repeat,Fast-Payer",
      notes: "Always orders skincare drops on launch day.",
      totalOrders: 5,
      deliveredOrders: 5,
      returnedOrders: 0,
      totalSpentCents: 1485000,
      riskScore: 4,
    },
    {
      name: "Rafiq Hasan",
      phone: "+1 646-320-9914",
      email: "rafiq.h@example.com",
      address: "712 Bergen St, Floor 2",
      city: "Brooklyn",
      channel: "WHATSAPP",
      tags: "Repeat,WhatsApp",
      notes: "Prefers evening courier drop-off.",
      totalOrders: 3,
      deliveredOrders: 3,
      returnedOrders: 0,
      totalSpentCents: 842000,
      riskScore: 8,
    },
    {
      name: "Elena Rostova",
      phone: "+1 310-774-5102",
      email: "elena.r@example.com",
      address: "1105 Abbot Kinney Blvd",
      city: "Los Angeles",
      channel: "TIKTOK",
      tags: "Creator,VIP",
      notes: "Tagged store in TikTok haul video (14k views).",
      totalOrders: 4,
      deliveredOrders: 4,
      returnedOrders: 0,
      totalSpentCents: 1120000,
      riskScore: 5,
    },
    {
      name: "Devon Carter",
      phone: "+1 312-559-8840",
      email: null,
      address: "2040 N Damen Ave",
      city: "Chicago",
      channel: "MESSENGER",
      tags: "COD-Watch,Verify-Call",
      notes: "Refused 2 COD deliveries previously — always confirm by phone before packing.",
      totalOrders: 3,
      deliveredOrders: 1,
      returnedOrders: 2,
      totalSpentCents: 265000,
      riskScore: 82,
    },
    {
      name: "Sana Al-Mansoor",
      phone: "+1 512-409-7723",
      email: "sana.m@example.com",
      address: "904 South Congress Ave, Unit 12",
      city: "Austin",
      channel: "STOREFRONT",
      tags: "VIP,Prepaid",
      notes: "High AOV buyer, gift-wrap preferred.",
      totalOrders: 6,
      deliveredOrders: 6,
      returnedOrders: 0,
      totalSpentCents: 1940000,
      riskScore: 3,
    },
    {
      name: "Liam O'Connor",
      phone: "+1 206-612-3044",
      email: "liam.oc@example.com",
      address: "1522 E Pine St",
      city: "Seattle",
      channel: "WHATSAPP",
      tags: "New",
      notes: "Asked for hoodie sizing guide via WhatsApp.",
      totalOrders: 1,
      deliveredOrders: 1,
      returnedOrders: 0,
      totalSpentCents: 289000,
      riskScore: 15,
    },
    {
      name: "Chloe Tremblay",
      phone: "+1 305-918-6601",
      email: "chloe.t@example.com",
      address: "2810 NW 2nd Ave, Wynwood",
      city: "Miami",
      channel: "INSTAGRAM",
      tags: "Repeat",
      notes: "Loves linen apparel and candles.",
      totalOrders: 2,
      deliveredOrders: 2,
      returnedOrders: 0,
      totalSpentCents: 615000,
      riskScore: 10,
    },
    {
      name: "Marcus Bell",
      phone: "+1 404-219-4430",
      email: null,
      address: "645 Ponce de Leon Ave NE",
      city: "Atlanta",
      channel: "MESSENGER",
      tags: "COD-Watch",
      notes: "One past return due to missed delivery window.",
      totalOrders: 2,
      deliveredOrders: 1,
      returnedOrders: 1,
      totalSpentCents: 448000,
      riskScore: 54,
    },
  ];

  const customers: Customer[] = [];
  for (const c of customerData) {
    customers.push(
      await prisma.customer.create({
        data: { ...c, workspaceId: workspace.id },
      })
    );
  }

  type SeedOrderSpec = {
    code: string;
    custIdx: number;
    channel: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    daysBack: number;
    courier: string;
    tracking: string;
    sourceMessage?: string;
    items: Array<{ prodIdx: number; qty: number }>;
  };

  const orderSpecs: SeedOrderSpec[] = [
    {
      code: "NV-1041",
      custIdx: 4,
      channel: "STOREFRONT",
      status: "DELIVERED",
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      daysBack: 24,
      courier: "FedEx Express",
      tracking: "FX-88412093",
      items: [
        { prodIdx: 0, qty: 2 },
        { prodIdx: 4, qty: 2 },
      ],
    },
    {
      code: "NV-1042",
      custIdx: 0,
      channel: "INSTAGRAM",
      status: "DELIVERED",
      paymentMethod: "PREPAID",
      paymentStatus: "PAID",
      daysBack: 21,
      courier: "UPS Ground",
      tracking: "1Z999AA10123",
      sourceMessage: "Heyy can I grab 2 Solaris serums and 1 lip tint trio? Same Valencia St address!",
      items: [
        { prodIdx: 1, qty: 2 },
        { prodIdx: 6, qty: 1 },
      ],
    },
    {
      code: "NV-1043",
      custIdx: 1,
      channel: "WHATSAPP",
      status: "DELIVERED",
      paymentMethod: "COD",
      paymentStatus: "PAID",
      daysBack: 18,
      courier: "Steadfast Metro",
      tracking: "SM-441029",
      sourceMessage: "Bro send 1 Aurora hoodie size L and 1 AeroTech crossbody to 712 Bergen St Brooklyn, COD",
      items: [
        { prodIdx: 0, qty: 1 },
        { prodIdx: 5, qty: 1 },
      ],
    },
    {
      code: "NV-1044",
      custIdx: 2,
      channel: "TIKTOK",
      status: "DELIVERED",
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      daysBack: 15,
      courier: "DHL Parcel",
      tracking: "DHL-7719023",
      items: [
        { prodIdx: 2, qty: 2 },
        { prodIdx: 1, qty: 1 },
      ],
    },
    {
      code: "NV-1045",
      custIdx: 3,
      channel: "MESSENGER",
      status: "RETURNED",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      daysBack: 13,
      courier: "Local Rider",
      tracking: "LR-22019",
      sourceMessage: "Need 1 obsidian wallet send cash on delivery 2040 N Damen Ave",
      items: [{ prodIdx: 3, qty: 1 }],
    },
    {
      code: "NV-1046",
      custIdx: 6,
      channel: "INSTAGRAM",
      status: "DELIVERED",
      paymentMethod: "PREPAID",
      paymentStatus: "PAID",
      daysBack: 11,
      courier: "UPS 2nd Day",
      tracking: "1Z999AA10992",
      items: [
        { prodIdx: 2, qty: 1 },
        { prodIdx: 4, qty: 2 },
      ],
    },
    {
      code: "NV-1047",
      custIdx: 5,
      channel: "WHATSAPP",
      status: "DELIVERED",
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      daysBack: 9,
      courier: "FedEx Home",
      tracking: "FX-88419200",
      items: [
        { prodIdx: 0, qty: 1 },
        { prodIdx: 7, qty: 1 },
      ],
    },
    {
      code: "NV-1048",
      custIdx: 4,
      channel: "STOREFRONT",
      status: "DELIVERED",
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      daysBack: 7,
      courier: "FedEx Express",
      tracking: "FX-88422110",
      items: [
        { prodIdx: 5, qty: 2 },
        { prodIdx: 3, qty: 1 },
      ],
    },
    {
      code: "NV-1049",
      custIdx: 0,
      channel: "INSTAGRAM",
      status: "SHIPPED",
      paymentMethod: "PREPAID",
      paymentStatus: "PAID",
      daysBack: 4,
      courier: "UPS Ground",
      tracking: "1Z999AA11450",
      sourceMessage: "Restock order! 2 Aurora Hoodies + 1 Candle please, paid via link.",
      items: [
        { prodIdx: 0, qty: 2 },
        { prodIdx: 4, qty: 1 },
      ],
    },
    {
      code: "NV-1050",
      custIdx: 2,
      channel: "TIKTOK",
      status: "SHIPPED",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      daysBack: 3,
      courier: "DHL Express",
      tracking: "DHL-9928311",
      items: [
        { prodIdx: 6, qty: 2 },
        { prodIdx: 1, qty: 1 },
      ],
    },
    {
      code: "NV-1051",
      custIdx: 1,
      channel: "WHATSAPP",
      status: "PACKED",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      daysBack: 2,
      courier: "Steadfast Metro",
      tracking: "SM-448902",
      sourceMessage: "Hey! Please pack 2 Velvet Linen Shirts and 1 Merino Beanie for Brooklyn.",
      items: [
        { prodIdx: 2, qty: 2 },
        { prodIdx: 7, qty: 1 },
      ],
    },
    {
      code: "NV-1052",
      custIdx: 7,
      channel: "MESSENGER",
      status: "CONFIRMED",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      daysBack: 1,
      courier: "UPS Ground",
      tracking: "PENDING-LABEL",
      items: [
        { prodIdx: 5, qty: 1 },
        { prodIdx: 3, qty: 1 },
      ],
    },
    {
      code: "NV-1053",
      custIdx: 6,
      channel: "INSTAGRAM",
      status: "CONFIRMED",
      paymentMethod: "PREPAID",
      paymentStatus: "PAID",
      daysBack: 1,
      courier: "FedEx Express",
      tracking: "FX-88439100",
      items: [
        { prodIdx: 0, qty: 1 },
        { prodIdx: 6, qty: 1 },
      ],
    },
    {
      code: "NV-1054",
      custIdx: 3,
      channel: "WHATSAPP",
      status: "PENDING",
      paymentMethod: "COD",
      paymentStatus: "UNPAID",
      daysBack: 0,
      courier: "Unassigned",
      tracking: "",
      sourceMessage: "Send 2 Obsidian MagSafe Wallets urgent today 2040 N Damen Ave Chicago cash on delivery",
      items: [{ prodIdx: 3, qty: 2 }],
    },
    {
      code: "NV-1055",
      custIdx: 4,
      channel: "STOREFRONT",
      status: "PENDING",
      paymentMethod: "CARD",
      paymentStatus: "PAID",
      daysBack: 0,
      courier: "FedEx Express",
      tracking: "",
      items: [
        { prodIdx: 1, qty: 2 },
        { prodIdx: 2, qty: 1 },
        { prodIdx: 4, qty: 1 },
      ],
    },
  ];

  const statusTimeline: Record<string, Array<{ status: string; title: string; desc: string }>> = {
    PENDING: [{ status: "PENDING", title: "Order Captured", desc: "Order logged and awaiting confirmation." }],
    CONFIRMED: [
      { status: "PENDING", title: "Order Captured", desc: "Order logged into Mahmudul Hasan Pulok OS." },
      { status: "CONFIRMED", title: "Order Confirmed", desc: "Inventory reserved and details verified." },
    ],
    PACKED: [
      { status: "PENDING", title: "Order Captured", desc: "Order received from customer." },
      { status: "CONFIRMED", title: "Order Confirmed", desc: "Stock allocated and approved." },
      { status: "PACKED", title: "Packed & Labeled", desc: "Quality checked, sealed, and awaiting courier pickup." },
    ],
    SHIPPED: [
      { status: "PENDING", title: "Order Captured", desc: "Order received from customer." },
      { status: "CONFIRMED", title: "Order Confirmed", desc: "Stock allocated and invoice issued." },
      { status: "PACKED", title: "Packed & Labeled", desc: "Parcel ready for courier dispatch." },
      { status: "SHIPPED", title: "In Transit", desc: "Handed over to courier — on the way to destination." },
    ],
    DELIVERED: [
      { status: "PENDING", title: "Order Captured", desc: "Order received." },
      { status: "CONFIRMED", title: "Order Confirmed", desc: "Verified and stock reserved." },
      { status: "PACKED", title: "Packed & Labeled", desc: "Dispatched from studio fulfillment." },
      { status: "SHIPPED", title: "Out for Delivery", desc: "Courier on final delivery route." },
      { status: "DELIVERED", title: "Delivered Successfully", desc: "Parcel received and signed by customer." },
    ],
    RETURNED: [
      { status: "PENDING", title: "Order Captured", desc: "COD order received." },
      { status: "SHIPPED", title: "Dispatched", desc: "Courier attempted delivery twice." },
      { status: "RETURNED", title: "Returned to Sender", desc: "Customer unreachable; stock restored." },
    ],
  };

  for (const spec of orderSpecs) {
    const cust = customers[spec.custIdx];
    const itemsPrepared = spec.items.map((it) => {
      const p = products[it.prodIdx];
      return {
        productId: p.id,
        productName: p.name,
        variant: p.variant,
        sku: p.sku,
        quantity: it.qty,
        unitPriceCents: p.priceCents,
        unitCostCents: p.costCents,
        lineTotalCents: p.priceCents * it.qty,
      };
    });

    const subtotalCents = itemsPrepared.reduce((acc, i) => acc + i.lineTotalCents, 0);
    const costTotalCents = itemsPrepared.reduce((acc, i) => acc + i.unitCostCents * i.quantity, 0);
    const shippingCents = 12000;
    const totalCents = subtotalCents + shippingCents;
    const profitCents =
      spec.status === "RETURNED" ? -shippingCents : subtotalCents - costTotalCents;

    const createdAt = daysAgo(spec.daysBack, 2);
    const steps = statusTimeline[spec.status] || statusTimeline.PENDING;

    await prisma.order.create({
      data: {
        workspaceId: workspace.id,
        orderCode: spec.code,
        customerId: cust.id,
        customerName: cust.name,
        customerPhone: cust.phone,
        shippingAddress: `${cust.address}, ${cust.city}`,
        channel: spec.channel,
        status: spec.status,
        paymentMethod: spec.paymentMethod,
        paymentStatus: spec.paymentStatus,
        subtotalCents,
        shippingCents,
        discountCents: 0,
        totalCents,
        costTotalCents,
        profitCents,
        courierName: spec.courier,
        trackingNumber: spec.tracking,
        sourceMessage: spec.sourceMessage || null,
        stockDeducted: spec.status !== "RETURNED",
        createdAt,
        items: { create: itemsPrepared },
        events: {
          create: steps.map((s, idx) => ({
            status: s.status,
            title: s.title,
            description: s.desc,
            createdAt: new Date(createdAt.getTime() + idx * 4 * 3600 * 1000),
          })),
        },
      },
    });
  }

  const expenses = [
    { title: "Meta / Instagram Reels Conversion Ads", category: "ADS", amountCents: 1250000, daysBack: 22 },
    { title: "TikTok Spark Ads — Skincare Drop", category: "ADS", amountCents: 880000, daysBack: 14 },
    { title: "Custom Matte Mailer Boxes & Tissue", category: "PACKAGING", amountCents: 420000, daysBack: 17 },
    { title: "Return Courier Losses (COD)", category: "COURIER", amountCents: 165000, daysBack: 12 },
    { title: "Meta Retargeting Campaign", category: "ADS", amountCents: 740000, daysBack: 5 },
    { title: "Thermal Labels & Fragile Tape", category: "PACKAGING", amountCents: 185000, daysBack: 3 },
  ];

  for (const exp of expenses) {
    await prisma.expense.create({
      data: {
        workspaceId: workspace.id,
        title: exp.title,
        category: exp.category,
        amountCents: exp.amountCents,
        date: daysAgo(exp.daysBack),
      },
    });
  }

  const templates = [
    {
      name: "Instant Order Confirmation + Tracking",
      category: "CONFIRMATION",
      body: "Hi {{customer_name}}! Your {{store_name}} order {{order_code}} (Total: {{total}}) is confirmed and reserved. Track your parcel live anytime here: {{tracking_url}}",
      usageCount: 148,
    },
    {
      name: "Dispatched with Courier Update",
      category: "SHIPPED",
      body: "Great news {{customer_name}}! Your order {{order_code}} has been handed over to {{courier}} (Tracking: {{tracking_number}}). Live status: {{tracking_url}}",
      usageCount: 94,
    },
    {
      name: "COD Risk Shield Verification",
      category: "COD_VERIFY",
      body: "Hello {{customer_name}}, before we pack your Cash-on-Delivery order {{order_code}} ({{total}}) for {{address}}, please reply YES to confirm you'll be available to receive it!",
      usageCount: 62,
    },
    {
      name: "DM Abandoned Inquiry Nudge",
      category: "ABANDONED",
      body: "Hey {{customer_name}}! We held the item you asked about — stock is running low today. Want me to lock in your order now or send our 1-click checkout link? {{storefront_url}}",
      usageCount: 51,
    },
    {
      name: "30-Day VIP Repeat Buyer Reward",
      category: "VIP_PROMO",
      body: "Hi {{customer_name}}! Thank you for being one of our favorite {{store_name}} VIPs. Enjoy 15% OFF your next drop with code VIP15 here: {{storefront_url}}",
      usageCount: 37,
    },
  ];

  for (const t of templates) {
    await prisma.messageTemplate.create({
      data: { ...t, workspaceId: workspace.id },
    });
  }

  console.log("Seed completed successfully! Demo login: demo@nuvio.app / demo1234");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
