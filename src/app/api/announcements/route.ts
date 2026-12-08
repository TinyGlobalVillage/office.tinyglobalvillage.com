import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import {
  getAllAnnouncements,
  addAnnouncement,
  dismissAnnouncement,
  type StackUpdateItem,
} from "@/lib/announcements-store";
import { emailAnnouncement, freshStackUpdates } from "@/lib/announcements/email.service";

const ANNOUNCE_TOKEN = process.env.ANNOUNCE_TOKEN;

// GET — list all announcements (member session required)
export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getAllAnnouncements());
}

// POST — create announcement (bearer token from cron script)
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!ANNOUNCE_TOKEN || authHeader !== `Bearer ${ANNOUNCE_TOKEN}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.type || !body?.title || !body?.data) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // stack-update: one alert per version, ever. Already-announced versions are dropped here;
  // nothing new → nothing posted, nobody emailed.
  if (body.type === "stack-update") {
    const raw = Array.isArray(body.data?.items) ? (body.data.items as StackUpdateItem[]) : [];
    const fresh = freshStackUpdates(raw.slice(0, 500));
    if (!fresh.length) return NextResponse.json({ ok: true, skipped: true, new: 0 });
    const sec = fresh.filter((i) => i.class === "security").length;
    body.title = `${fresh.length} stack update${fresh.length === 1 ? "" : "s"}${sec ? ` · ${sec} security` : ""}`;
    body.data = { items: fresh };
  }

  const announcement = addAnnouncement({
    title: body.title,
    type: body.type,
    status: "pending",
    data: body.data,
  });

  await emailAnnouncement(body);

  return NextResponse.json(announcement, { status: 201 });
}

// PATCH — dismiss an announcement (member session required)
export async function PATCH(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json().catch(() => ({}));
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const username = token.name ?? token.username ?? "unknown";
  const ok = dismissAnnouncement(id, username);

  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
