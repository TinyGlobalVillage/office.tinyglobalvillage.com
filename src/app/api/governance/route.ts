// /api/governance — the governance room (utils/scripts/governance/README.md).
// GET ?view=doc|versions|compare|files|log|entry|lanes|duplicates = staff read it.
// POST { do: act|save|restore|propose|hold|lanes|check|dedup-rule|dedup-scan, … } = admins decide, signed with their username.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { requireStaff } from "@/lib/api-staff";
import { deployableSites, governance } from "@/lib/governance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID = /^[a-z0-9]{4,40}$/;
const SHA = /^[0-9a-f]{6,40}$/;
const LANE = /^[A-Za-z0-9][\w.-]{0,79}$/;
const CARD = /^c[0-9a-f]{10}$/;
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** `--flag=value`: a value that starts with a dash stays a value. Throws on a value that isn't allowed. */
function flags(body: Record<string, unknown>, spec: Record<string, RegExp | number>): string[] {
  const out: string[] = [];
  for (const [key, rule] of Object.entries(spec)) {
    const v = body[key];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string") throw new Error(`Bad ${key}`);
    if (typeof rule === "number" ? v.length > rule : !rule.test(v)) throw new Error(typeof rule === "number" ? `Keep the ${key} under ${rule} characters` : `Bad ${key}`);
    out.push(`--${key}=${v}`);
  }
  return out;
}

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const q = Object.fromEntries(req.nextUrl.searchParams);
  const canDecide = gate.role === "admin";
  try {
    switch (q.view) {
      case "doc": return NextResponse.json({ ...(await governance<object>(["doc", ...flags(q, { at: SHA })])), canDecide, ok: true });
      case "versions": return NextResponse.json({ ...(await governance<object>(["versions"])), ok: true });
      case "compare": return NextResponse.json({ ...(await governance<object>(["compare", ...flags(q, { at: SHA, to: SHA })])), ok: true });
      case "files": return NextResponse.json({ ...(await governance<object>(["files", ...flags(q, { path: 400 })])), ok: true });
      case "log": {
        const [log, sites] = await Promise.all([governance<object>(["log"]), deployableSites()]);
        return NextResponse.json({ ...log, sites, canDecide, ok: true });
      }
      case "entry": return NextResponse.json({ entry: await governance(["log", ...flags(q, { id: ID })]), ok: true });
      case "lanes": return NextResponse.json({ ...(await governance<object>(["lanes"])), canDecide, ok: true });
      case "duplicates": {      // the de-dup workbench: the queue, one look (?look=), one card with every copy (?card=), or the finished jobs (?done=1)
        const args = flags(q, { family: /^[a-z]{3,20}$/, look: /^[a-z]+(\.[a-z]+){3}$/, where: /^[\w &-]{1,60}$/, card: CARD });
        return NextResponse.json({ ...(await governance<object>(["dedup", ...args, ...(q.done ? ["--done"] : [])])), canDecide, ok: true });
      }
      default: return fail("Nothing to show");
    }
  } catch (e) {
    return fail((e as Error).message, 500);
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Nothing sent");
  const by = `--by=${gate.username}`;
  try {
    switch (body.do) {
      case "act": {
        const args = flags(body, { id: ID, action: /^[a-z_]{3,20}$/, text: 8000, title: 300, section: 200, until: /^\d{4}-\d\d-\d\d$/, lane: LANE });
        return NextResponse.json({ ok: true, entry: await governance(["act", ...args, by]) });
      }
      case "save": {
        if (typeof body.text !== "string" || !body.text.trim() || body.text.length > 400_000) return fail("The doc is empty or too long");
        return NextResponse.json({ ok: true, doc: await governance(["save", ...flags(body, { base: SHA, why: 200 }), by], body.text) });
      }
      case "restore": return NextResponse.json({ ok: true, doc: await governance(["restore", ...flags(body, { at: SHA }), by]) });
      case "propose": return NextResponse.json({ ok: true, entry: await governance(["propose", ...flags(body, { title: 300, text: 8000, section: 200 }), by]) });
      case "hold": return NextResponse.json({ ok: true, entry: await governance(["hold", ...flags(body, { scope: /^(\*|lane:[\w.-]{1,80}|[a-z0-9.-]{3,80})$/, text: 600 }), by]) });
      case "lanes": {
        const lanes = Array.isArray(body.lanes) ? body.lanes.filter((l): l is string => typeof l === "string" && LANE.test(l)).slice(0, 80) : [];
        if (!lanes.length) return fail("Pick a lane");
        const args = flags(body, { action: /^(update|ask|stop|resume|reboot)$/ });
        return NextResponse.json({ ok: true, ...(await governance<object>(["do", ...args, ...lanes.map((l) => `--lane=${l}`), by, "--detach"])) });
      }
      case "dedup-rule": {      // a person's ruling on a look-alike: it becomes a ruling and a job in the Log
        const cards = Array.isArray(body.cards) ? body.cards.filter((c): c is string => typeof c === "string" && CARD.test(c)).slice(0, 60) : [];
        if (!cards.length) return fail("Pick a card");
        const args = flags(body, { verdict: /^(use_atom|variant|promote|keep|undo)$/, atom: /^i[0-9a-f]{10}$/, text: 600 });
        return NextResponse.json({ ok: true, ...(await governance<object>(["dedup-rule", ...args, ...cards.map((c) => `--card=${c}`), by])) });
      }
      case "dedup-scan": return NextResponse.json({ ok: true, ...(await governance<object>(["dedup-scan", by, "--detach"])) });
      case "check": return NextResponse.json({ ok: true, ...(await governance<object>(["check", ...flags(body, { lane: LANE }), by, "--detach"])) });
      default: return fail("Unknown action");
    }
  } catch (e) {
    return fail((e as Error).message);
  }
}
