// /api/admin/paypal/config — Office operator control for the @tgv/module-paypal faucet killswitch.
//
//   GET → the current config (global killswitch + per-tenant map: enabled + credentials).
//   PUT → toggle the global killswitch, toggle a tenant's enablement, OR upsert a tenant's
//         credentials (label / clientId / hostedButtonId / merchantEmail); write the shared file;
//         audit the change to admin_audit_log.
//
// PayPal enablement is operator/tenant config (an on/off + public credentials), NOT tenant-owned
// money — the money never touches TGV, it goes straight to the tenant's own PayPal. So Office owns
// the file directly (see lib/paypal-config.ts); each host reads the same file. Nothing here is a
// secret (the PayPal client-id is public), so the audit may store the full before/after config.
//
// Gated by requireAdmin; the change is attributed to the operator's legacy users.id.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { readPaypalConfig } from "@/lib/paypal-config";
import { type PaypalConfigPutBody, updatePaypalConfig } from "@/lib/paypal/paypal.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ config: readPaypalConfig() });
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as PaypalConfigPutBody | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await updatePaypalConfig(body, actorUserId, gate.username);
  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error === "config_corrupt" ? 409 : 400 },
    );
  }
  return NextResponse.json(result);
}
