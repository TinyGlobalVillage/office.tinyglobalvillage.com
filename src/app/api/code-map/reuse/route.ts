// /api/code-map/reuse — the reuse log (utils/scripts/code-map/reuse.py).
// GET = staff read it. POST { id, status?, reason?, note? } = admins edit, approve or reject one line,
// signed with their username.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { requireStaff } from "@/lib/api-staff";
import { codeMap } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = new Set(["pending", "approved", "rejected", "cleaned"]);

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  try {
    const out = await codeMap<Record<string, unknown>>(["reuse", "list"]);
    return NextResponse.json({ ...out, canDecide: gate.role === "admin", ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!/^[a-z0-9]{4,40}$/.test(id)) return NextResponse.json({ ok: false, error: "Bad entry id" }, { status: 400 });
  // `--flag=value`: a value that starts with a dash stays a value
  const args = ["reuse", "decide", id, `--by=${gate.username}`];
  if (body?.status !== undefined) {
    if (!STATUSES.has(String(body.status))) return NextResponse.json({ ok: false, error: "Bad status" }, { status: 400 });
    args.push(`--status=${body.status}`);
  }
  for (const key of ["reason", "note"] as const) {
    const value = body?.[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || value.length > 600) return NextResponse.json({ ok: false, error: "Keep it under 600 characters" }, { status: 400 });
    args.push(`--${key}=${value}`);
  }
  try {
    return NextResponse.json({ ok: true, entry: await codeMap(args) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 400 });
  }
}
