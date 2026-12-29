import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth";
import { runAiStudioTask } from "@/lib/ai-brain";

const studioSchema = z.object({
  task: z.enum(["PRODUCT_COPY", "DM_REPLY", "CAMPAIGN_BUILDER", "PRICING_SIMULATOR"]),
  input: z.record(z.unknown()).default({}),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = studioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid AI studio task" }, { status: 400 });
    }

    const customKey = request.headers.get("x-gemini-key");
    const result = await runAiStudioTask(
      ctx.workspace.id,
      parsed.data.task,
      parsed.data.input,
      customKey
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI Studio error:", error);
    return NextResponse.json({ error: "AI studio generation failed" }, { status: 500 });
  }
}
