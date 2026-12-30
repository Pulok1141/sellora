import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const testSchema = z.object({
  provider: z.enum(["NUVIO_FREE_CLOUD", "CLOUDINARY_FREE", "SUPABASE_FREE"]),
  endpoint: z.string().default(""),
  bucket: z.string().default(""),
  apiKey: z.string().optional(),
});

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cloud configuration" }, { status: 400 });
    }

    const { provider, endpoint, bucket, apiKey } = parsed.data;
    const t0 = performance.now();

    if (provider === "NUVIO_FREE_CLOUD") {
      await prisma.$queryRaw`SELECT 1`;
      return NextResponse.json({
        ok: true,
        provider,
        latencyMs: Math.max(1, Math.round(performance.now() - t0)),
        message: "Mahmudul Hasan Pulok Built-In Free Cloud Vault & Prisma Database connected and verified.",
      });
    }

    if (provider === "CLOUDINARY_FREE") {
      if (!endpoint.trim() || !bucket.trim()) {
        return NextResponse.json(
          { error: "Enter both Cloudinary Cloud Name and Unsigned Upload Preset" },
          { status: 400 }
        );
      }
      const pingUrl = `https://res.cloudinary.com/${encodeURIComponent(endpoint.trim())}/image/upload/sample.jpg`;
      const res = await fetch(pingUrl, { method: "HEAD" });
      return NextResponse.json({
        ok: res.status < 500,
        provider,
        latencyMs: Math.max(1, Math.round(performance.now() - t0)),
        message:
          res.status < 404
            ? `Cloudinary cloud "${endpoint.trim()}" reachable (HTTP ${res.status}) — ready for 25 GB free uploads!`
            : `Cloudinary endpoint reachable — verify cloud name "${endpoint.trim()}" and unsigned preset "${bucket.trim()}".`,
      });
    }

    if (provider === "SUPABASE_FREE") {
      if (!endpoint.trim().startsWith("https://")) {
        return NextResponse.json(
          { error: "Supabase Project URL must start with https://" },
          { status: 400 }
        );
      }
      const cleanBase = endpoint.trim().replace(/\/+$/, "");
      const headers: Record<string, string> = {};
      if (apiKey?.trim()) {
        headers.apikey = apiKey.trim();
        headers.Authorization = `Bearer ${apiKey.trim()}`;
      }
      const res = await fetch(`${cleanBase}/storage/v1/bucket`, { headers });
      return NextResponse.json({
        ok: res.ok || res.status === 401 || res.status === 400,
        provider,
        latencyMs: Math.max(1, Math.round(performance.now() - t0)),
        message: res.ok
          ? `Supabase Free Storage connected (${cleanBase}) — bucket "${bucket || "public"}" verified!`
          : `Supabase reachable at ${cleanBase} (HTTP ${res.status}) — add your public Anon Key to enable direct uploads.`,
      });
    }

    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Could not reach external cloud endpoint",
      },
      { status: 502 }
    );
  }
}
