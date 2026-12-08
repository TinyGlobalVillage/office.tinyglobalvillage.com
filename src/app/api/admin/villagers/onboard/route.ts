// /api/admin/villagers/onboard — operator-driven villager onboarding (P7
// "Add-villager onboarding"). Office collects the intent (person, subdomain,
// template, comp levers) and forwards to tgv.com's internal orchestrator
// (/api/internal/onboard-villager) via the internal-secret seam — tgv.com owns
// person/site/Keycloak/template writes; Office attributes + audits the action.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { readRoster } from "@/lib/member-auth/bridge";
import { forwardOnboardToTgv, recordOfficeOnboard } from "@/lib/villagers/onboard.service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return NextResponse.json({ error: "internal_secret_unconfigured" }, { status: 503 });

  const actorId = await resolveAdminActorId(gate.username);
  if (!actorId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  let bodyText = await req.text();

  // Staff-superadmin-on-tenant grant (checklist #14): the modal names a staff
  // member by roster USERNAME; only Office holds the roster, so the
  // username→email resolution happens here — HQ receives {username, email} and
  // an unknown username never crosses the seam. Plain onboards (no staffGrant)
  // forward byte-identical.
  let staffGrant: { username: string; email: string } | null = null;
  try {
    const parsed = JSON.parse(bodyText) as Record<string, unknown>;
    const sg = parsed.staffGrant as { username?: unknown } | null | undefined;
    if (sg && typeof sg.username === "string" && sg.username.trim()) {
      const username = sg.username.trim();
      const roster = readRoster();
      const entry = roster[username];
      if (!entry) {
        return NextResponse.json(
          { error: `staff_not_in_roster:${username}` },
          { status: 400 },
        );
      }
      staffGrant = { username, email: entry.email };
      parsed.staffGrant = staffGrant;
      bodyText = JSON.stringify(parsed);
    }
  } catch {
    /* not JSON — let HQ answer invalid_json */
  }

  const res = await forwardOnboardToTgv(bodyText, secret, actorId);
  if (!res) return NextResponse.json({ error: "tgv_unreachable" }, { status: 502 });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (res.ok && data.ok) {
    await recordOfficeOnboard(bodyText, data, staffGrant, actorId, gate);
  }

  return NextResponse.json(data, { status: res.status });
}
