// /api/admin/villagers/member-profile — operator view of ONE member (villager).
//
// GET ?memberId=<uuid> → { member, sites, billing }
//   member  = members core (incl. created_at = "Member since")
//   sites   = the member's tenants (villager + villager_clients → villager_sites;
//             the B3 split of the old tenant-membership junction) + per-site
//             Yellow Pages founding status (founding is keyed on members.id)
//   billing = member_billing operator-intent row (null until set)
//
// Read-only; raw SQL via db.execute() (cross-bundle is(Column) — memory
// feedback_drizzle_turbopack_select_fields). Billing is WRITTEN by the sibling
// member-billing route; founding is toggled via /api/admin/members/founding.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import {
  getProfileMember,
  getProfileSitesAndBilling,
} from "@/lib/villagers/member-profile.service";

export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const memberId = (
    new URL(req.url).searchParams.get("memberId") ?? ""
  ).trim();
  if (!UUID_RE.test(memberId)) {
    return NextResponse.json(
      { ok: false, error: "memberId must be a uuid" },
      { status: 400 },
    );
  }

  const member = await getProfileMember(memberId);
  if (!member) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }

  const { sites, billing } = await getProfileSitesAndBilling(memberId);

  return NextResponse.json({ ok: true, member, sites, billing });
}
