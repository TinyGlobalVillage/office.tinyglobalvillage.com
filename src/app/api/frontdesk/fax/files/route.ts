// GET /api/frontdesk/fax/files?q= — the PDFs in the signed-in staff member's own TGV storage, newest first, for the
// Fax tab's "From TGV storage" list. Names and sizes only; the bytes are read on the server at send time.
import { type NextRequest, NextResponse } from "next/server";
import { reachSql } from "@tgv/module-storage/server";
import { requireAuth } from "@/lib/api-auth";
import { pgPool } from "@/lib/pg-pool";
import { faxSenderScope } from "@/lib/frontdesk/fax/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  try {
    const scope = await faxSenderScope(token.username ?? token.sub ?? "");
    if (!scope) return NextResponse.json({ files: [] });
    const reach = await reachSql(pgPool, scope, "f", 1, 2);
    const r = await pgPool.query(
      `SELECT f.id, f.filename, coalesce(nullif(f.title, ''), f.filename) AS name, f.size_bytes, f.created_at
         FROM public.member_storage_files f
        WHERE ${reach} AND f.content_type = 'application/pdf' AND f.derived_from IS NULL
          AND ($3 = '' OR f.filename ILIKE '%' || $3 || '%' OR coalesce(f.title, '') ILIKE '%' || $3 || '%')
        ORDER BY f.created_at DESC LIMIT 100`,
      [scope.siteId, scope.memberId, q.replace(/[%_\\]/g, "\\$&")],
    );
    return NextResponse.json({
      files: r.rows.map((x) => ({ id: String(x.id), name: String(x.name), bytes: Number(x.size_bytes), at: x.created_at instanceof Date ? x.created_at.toISOString() : String(x.created_at) })),
    });
  } catch {
    return NextResponse.json({ error: "Could not list your PDFs." }, { status: 500 });
  }
}
