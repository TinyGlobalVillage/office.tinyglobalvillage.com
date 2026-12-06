import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getDrawerAutoHide, setDrawerAutoHide } from "@/lib/drawer-prefs-store";

// t470 #2 — the signed-in user's drawer-knob auto-hide, kept server-side so it follows them.
export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token?.username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ autoHide: getDrawerAutoHide(token.username) });
}

export async function PUT(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token?.username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.autoHide !== "boolean") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  return NextResponse.json({ autoHide: setDrawerAutoHide(token.username, body.autoHide) });
}
