import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth";
import { runCopilotTurn } from "@/lib/ai-brain";

const copilotSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .optional(),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = copilotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid message" }, { status: 400 });
    }

    const customKey = request.headers.get("x-gemini-key");
    const response = await runCopilotTurn(
      ctx.workspace.id,
      parsed.data.message,
      parsed.data.history || [],
      customKey
    );

    return NextResponse.json(response);
  } catch (error) {
    console.error("AI Copilot error:", error);
    return NextResponse.json({ error: "AI Co-Pilot encountered an issue" }, { status: 500 });
  }
}
