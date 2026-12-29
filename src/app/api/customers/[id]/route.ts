import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const patchCustomerSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  phone: z.string().min(3).max(40).optional(),
  address: z.string().max(300).optional(),
  city: z.string().max(80).optional(),
  tags: z.string().max(200).optional(),
  notes: z.string().max(600).optional(),
  riskScore: z.number().int().min(0).max(100).optional(),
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
  const parsed = patchCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const existing = await prisma.customer.findFirst({
    where: { id, workspaceId: ctx.workspace.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  const customer = await prisma.customer.update({
    where: { id: existing.id },
    data: parsed.data,
  });

  return NextResponse.json({ customer });
}
