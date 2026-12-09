// POST /api/admin/im-import            → DRY RUN: do the whole move, report it, roll it back.
// POST /api/admin/im-import?commit=1   → do it for real.
//
// The one-time move of Office's file-backed chat (data/*.json) into the shared messenger's tables.
// Admin only. Safe to run twice: a message that was already moved is skipped, so a second run
// reports zero added. The JSON files are read, never written — they stay as the fallback copy.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getOfficeRole } from "@/lib/member-auth/bridge";
import { importOfficeChatFiles } from "@/lib/im/import";

export async function POST(req: NextRequest) {
  const token = await requireAuth(req);
  const username = token?.username ?? token?.sub;
  if (!username || getOfficeRole(username) !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const commit = req.nextUrl.searchParams.get("commit") === "1";

  const result = await importOfficeChatFiles(commit);
  if (result.kind === "failed") {
    return NextResponse.json({ error: "Import failed — nothing was changed", detail: result.detail }, { status: 500 });
  }
  return NextResponse.json({ committed: commit, mapped: result.mapped, report: result.report });
}
