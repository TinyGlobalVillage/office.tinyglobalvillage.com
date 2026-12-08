// GET /api/hardening/privacy/sensitive-reads — the read-audit log (board t296, HIPAA Phase 2) for the
// Privacy & Data HCM: who opened a cloud recording, a client's chart or a form's responses, and when.
// Written by tinyglobalvillage.com (src/lib/audit/sensitiveReads.ts) into sensitive_reads (0331).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listSensitiveReads } from "@/lib/privacy/privacy-audit.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const rows = await listSensitiveReads();
  return NextResponse.json({ rows });
}
