import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const createTemplateSchema = z.object({
  name: z.string().min(2).max(100),
  category: z
    .enum(["CONFIRMATION", "SHIPPED", "COD_VERIFY", "ABANDONED", "VIP_PROMO"])
    .default("CONFIRMATION"),
  body: z.string().min(5).max(2000),
});

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const templates = await prisma.messageTemplate.findMany({
    where: { workspaceId: ctx.workspace.id },
    orderBy: { usageCount: "desc" },
  });

  return NextResponse.json({ templates, workspace: ctx.workspace });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid template" }, { status: 400 });
    }

    const template = await prisma.messageTemplate.create({
      data: {
        workspaceId: ctx.workspace.id,
        name: parsed.data.name.trim(),
        category: parsed.data.category,
        body: parsed.data.body.trim(),
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error("Create template error:", error);
    return NextResponse.json({ error: "Failed to save template" }, { status: 500 });
  }
}
