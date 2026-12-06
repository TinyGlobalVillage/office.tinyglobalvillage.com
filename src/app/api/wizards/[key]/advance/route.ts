export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse, type NextRequest } from "next/server";
import { wizards, adminCtx, badRequest } from "@/lib/wizards/deps";

// t326 P7 — a test walk from the board records its steps into wizard_runs (the panel's Runs).
export async function POST(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const ctx = await adminCtx(req);
  if (ctx instanceof NextResponse) return ctx;
  const { key } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    return NextResponse.json(await wizards().advance(ctx, { ...body, wizardKey: key }));
  } catch (e) {
    return badRequest(e);
  }
}
