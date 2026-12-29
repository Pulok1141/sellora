import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const patchTemplateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  category: z.string().optional(),
  body: z.string().min(5).max(2000).optional(),
  incrementUsage: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid template update" }, { status: 400 });
  }

  const existing = await prisma.messageTemplate.findFirst({
    where: { id, workspaceId: ctx.workspace.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const { incrementUsage, ...rest } = parsed.data;
  const template = await prisma.messageTemplate.update({
    where: { id: existing.id },
    data: {
      ...rest,
      ...(incrementUsage ? { usageCount: { increment: 1 } } : {}),
    },
  });

  return NextResponse.json({ template });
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
  await prisma.messageTemplate.deleteMany({
    where: { id, workspaceId: ctx.workspace.id },
  });

  return NextResponse.json({ ok: true });
}
