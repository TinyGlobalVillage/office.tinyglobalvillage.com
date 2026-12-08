// /api/esign/vault — the document library for the "Documents" gallery tile: every uploaded
// Office e-sign document (legal_documents, origin='office', active), with its latest signature
// layered on (signed status + signed-PDF pointer). Read-only, admin-only.
// Download of a signed PDF reuses /api/esign/pdf/[sigId]; delete uses DELETE /api/esign/documents.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listVaultDocuments } from "@/lib/esign/vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const documents = await listVaultDocuments();

  return NextResponse.json({ ok: true, documents });
}
