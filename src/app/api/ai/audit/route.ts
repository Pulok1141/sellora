import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { runStoreAudit } from "@/lib/ai-brain";

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const customKey = request.headers.get("x-gemini-key");
    const audit = await runStoreAudit(ctx.workspace.id, customKey);
    return NextResponse.json(audit);
  } catch (error) {
    console.error("AI Audit error:", error);
    return NextResponse.json({ error: "Failed to run AI store audit" }, { status: 500 });
  }
}
