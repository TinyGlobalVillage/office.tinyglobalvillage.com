// GET /api/admin/villagers/tenants?q=<search> — operator search of TENANT deployments (members) for
// the Managed Onboarding tile. Raw SQL (members lives in @tgv/module-registry, not Office's drizzle
// schema — avoids the cross-bundle is(Column) crash). Operator-only (requireAdmin).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { searchTenants } from "@/lib/villagers/search.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ tenants: [] });
  const like = `%${q}%`;

  return NextResponse.json({ tenants: await searchTenants(like) });
}
