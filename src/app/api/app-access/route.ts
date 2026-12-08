// /api/app-access — staff levels for the TGV desktop app (plan tgv-desktop-app.md P3; tables tgv.com 0254).
// GET  ?village=hq → levels, assignments, owners, the village's root ceiling, what the caller may edit.
// POST {action, …}: level.save | level.delete | assign | owner.save (owner.save = superadmin only).
// Superadmin edits every village; a village owner edits their own village's levels and staff, with
// Backend roots clipped to the ceiling HQ gave the village. Every change → hardening audit log.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse, type NextRequest } from "next/server";
import { APP_MODES, clipRoots } from "@tgv/module-auth/auth/member-auth/appAccess";
import { logHardeningAction } from "@/lib/audit-log";
import {
  appAccessCaller as caller,
  assignStaffLevel,
  deleteStaffLevel,
  findStaffLevel,
  listVillageAccess,
  memberByEmail,
  removeVillageOwner,
  saveStaffLevel,
  saveVillageOwner,
  unassignStaffLevel,
} from "@/lib/app-access/app-access.service";

const noStore = { "Cache-Control": "no-store" };
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status, headers: noStore });

function villageOf(v: unknown) {
  const s = String(v ?? "hq");
  return /^[a-z0-9-]{1,64}$/.test(s) ? s : null;
}

export async function GET(req: NextRequest) {
  const village = villageOf(req.nextUrl.searchParams.get("village"));
  if (!village) return fail("bad village");
  const c = await caller(village);
  if (!c) return fail("unauthorized", 401);
  if (c === "forbidden") return fail("not your village", 403);
  const { levels, members, owners } = await listVillageAccess(village);
  return NextResponse.json(
    { ok: true, village, levels, members, owners, ceiling: c.ceiling, modes: APP_MODES, superadmin: c.superadmin },
    { headers: noStore },
  );
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const village = villageOf(body.village);
  if (!village) return fail("bad village");
  const c = await caller(village);
  if (!c) return fail("unauthorized", 401);
  if (c === "forbidden") return fail("not your village", 403);
  const action = String(body.action ?? "");
  const audit = (success: boolean, target: string | null, details: Record<string, unknown>) =>
    logHardeningAction({ action: `app-access.${action}`, target, user: c.email, success, details: { village, ...details } });

  if (action === "level.save") {
    const l = (body.level ?? {}) as Record<string, unknown>;
    const name = String(l.name ?? "").trim().slice(0, 60);
    if (!name) return fail("name the level");
    const modes = (Array.isArray(l.modes) ? l.modes : []).map(String).filter((m) => (APP_MODES as readonly string[]).includes(m));
    const roots = clipRoots((Array.isArray(l.backend_roots) ? l.backend_roots : []).map(String), c.ceiling);
    const flags = { w: !!l.backend_writable, t: !!l.backend_terminal, g: !!l.backend_git };
    const row = await saveStaffLevel(village, l, name, modes, roots, flags, c.id);
    audit(!!row, row?.id ?? null, { name, modes, roots, ...flags });
    return row ? NextResponse.json({ ok: true, id: row.id, roots }, { headers: noStore }) : fail("level not found", 404);
  }

  if (action === "level.delete") {
    const row = await deleteStaffLevel(village, String(body.id ?? ""));
    audit(!!row, String(body.id ?? ""), {});
    return NextResponse.json({ ok: !!row }, { headers: noStore });
  }

  if (action === "assign") {
    const memberId = await memberByEmail(body.email);
    if (!memberId) return fail("no member with that email", 404);
    if (body.levelId) {
      const lv = await findStaffLevel(village, String(body.levelId));
      if (!lv) return fail("level not found", 404);
      await assignStaffLevel(village, memberId, lv.id, c.id);
    } else {
      await unassignStaffLevel(village, memberId);
    }
    audit(true, String(body.email ?? ""), { levelId: body.levelId ?? null });
    return NextResponse.json({ ok: true }, { headers: noStore });
  }

  if (action === "owner.save") {
    if (!c.superadmin) return fail("superadmin only", 403);
    const memberId = await memberByEmail(body.email);
    if (!memberId) return fail("no member with that email", 404);
    if (body.remove) {
      await removeVillageOwner(village, memberId);
    } else {
      await saveVillageOwner(village, memberId, body.backend_roots);
    }
    audit(true, String(body.email ?? ""), { remove: !!body.remove, roots: body.backend_roots ?? null });
    return NextResponse.json({ ok: true }, { headers: noStore });
  }

  return fail("unknown action");
}
