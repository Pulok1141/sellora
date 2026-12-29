import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { CURRENCIES, slugify } from "@/lib/format";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  storeName: z.string().min(2).max(80),
  currency: z.string().default("BDT"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const baseSlug = slugify(parsed.data.storeName) || "my-store";
    const slugSuffix = Math.floor(100 + Math.random() * 899);
    const existingSlug = await prisma.workspace.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${slugSuffix}` : baseSlug;

    const currencyMeta =
      CURRENCIES.find((c) => c.code === parsed.data.currency) || CURRENCIES[0];

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: {
          name: parsed.data.storeName.trim(),
          slug,
          currency: currencyMeta.code,
          currencySymbol: currencyMeta.symbol,
          plan: "STARTER",
          monthlyOrderLimit: 300,
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name: parsed.data.name.trim(),
          role: "OWNER",
          workspaceId: workspace.id,
        },
      });

      await tx.messageTemplate.createMany({
        data: [
          {
            workspaceId: workspace.id,
            name: "Instant Order Confirmation",
            category: "CONFIRMATION",
            body: "Hi {{customer_name}}! Your {{store_name}} order {{order_code}} ({{total}}) is confirmed. Track live here: {{tracking_url}}",
          },
          {
            workspaceId: workspace.id,
            name: "Dispatched + Tracking Update",
            category: "SHIPPED",
            body: "Good news {{customer_name}}! Order {{order_code}} is on the way via {{courier}} ({{tracking_number}}). Track: {{tracking_url}}",
          },
          {
            workspaceId: workspace.id,
            name: "COD Confirmation Check",
            category: "COD_VERIFY",
            body: "Hi {{customer_name}}, please reply YES to confirm Cash on Delivery ({{total}}) for order {{order_code}} to {{address}}.",
          },
        ],
      });

      return { user, workspace };
    });

    await setSessionCookie({
      userId: created.user.id,
      workspaceId: created.workspace.id,
      email: created.user.email,
    });

    return NextResponse.json(
      {
        user: {
          id: created.user.id,
          email: created.user.email,
          name: created.user.name,
          role: created.user.role,
        },
        workspace: created.workspace,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
