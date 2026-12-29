import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const createExpenseSchema = z.object({
  title: z.string().min(2).max(120),
  category: z.enum(["ADS", "PACKAGING", "COURIER", "SOFTWARE", "STAFF", "OTHER"]).default("ADS"),
  amountCents: z.number().int().min(1),
  date: z.string().optional(),
  notes: z.string().max(400).default(""),
});

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expenses = await prisma.expense.findMany({
    where: { workspaceId: ctx.workspace.id },
    orderBy: { date: "desc" },
  });

  return NextResponse.json({ expenses, workspace: ctx.workspace });
}

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid expense details" }, { status: 400 });
    }

    const expense = await prisma.expense.create({
      data: {
        workspaceId: ctx.workspace.id,
        title: parsed.data.title.trim(),
        category: parsed.data.category,
        amountCents: parsed.data.amountCents,
        date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
        notes: parsed.data.notes,
      },
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    console.error("Create expense error:", error);
    return NextResponse.json({ error: "Failed to save expense" }, { status: 500 });
  }
}
