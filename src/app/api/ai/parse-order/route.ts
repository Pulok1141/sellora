import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { parseChatOrder, type CatalogProduct } from "@/lib/ai-parser";

const parseSchema = z.object({
  message: z.string().min(4).max(3000),
  channel: z.string().default("WHATSAPP"),
  demoPreview: z.boolean().optional(),
});

const LANDING_DEMO_CATALOG: CatalogProduct[] = [
  {
    id: "demo-hoodie",
    name: "Aurora Silk Oversized Hoodie",
    sku: "LUM-HD-001",
    variant: "Obsidian Jade / L",
    category: "Streetwear",
    priceCents: 265000,
    costCents: 95000,
    stock: 28,
  },
  {
    id: "demo-serum",
    name: "Solaris Glow Peptide Serum",
    sku: "LUM-SK-002",
    variant: "30ml Dropper",
    category: "Skincare",
    priceCents: 165000,
    costCents: 52000,
    stock: 14,
  },
  {
    id: "demo-wallet",
    name: "Obsidian Matte MagSafe Wallet",
    sku: "LUM-AC-004",
    variant: "Carbon Black",
    category: "Accessories",
    priceCents: 135000,
    costCents: 42000,
    stock: 12,
  },
  {
    id: "demo-candle",
    name: "Noir Amber Soy Candle",
    sku: "LUM-HM-005",
    variant: "280g Smoked Vessel",
    category: "Lifestyle",
    priceCents: 119000,
    costCents: 36000,
    stock: 42,
  },
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = parseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please paste a valid chat message" }, { status: 400 });
    }

    const ctx = await getAuthContext();

    if (!ctx && !parsed.data.demoPreview) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let catalog: CatalogProduct[] = LANDING_DEMO_CATALOG;
    if (ctx) {
      catalog = await prisma.product.findMany({
        where: { workspaceId: ctx.workspace.id, isActive: true },
        select: {
          id: true,
          name: true,
          sku: true,
          variant: true,
          category: true,
          priceCents: true,
          costCents: true,
          stock: true,
        },
      });
    }

    const result = await parseChatOrder(parsed.data.message, parsed.data.channel, catalog);
    return NextResponse.json(result);
  } catch (error) {
    console.error("AI Parse error:", error);
    return NextResponse.json({ error: "Failed to parse message" }, { status: 500 });
  }
}
