// PayPal faucet operator config (@tgv/module-paypal): global killswitch, per-tenant enablement and
// public credentials; write the shared file, audit the change. Not tenant-owned money — the money
// goes straight to the tenant's own PayPal; nothing here is a secret. Moved out of
// api/admin/paypal/config/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { db, schema } from "@/lib/db-drizzle";
import {
  type PaypalEnablementConfig,
  type PaypalTenantConfig,
  SEED_CONFIG,
  isSafeTenantKey,
  readPaypalConfigStrict,
  writePaypalConfig,
} from "@/lib/paypal-config";

const CRED_FIELDS = ["label", "clientId", "hostedButtonId", "merchantEmail"] as const;

export type PaypalConfigPutBody = {
  globalKillswitch?: boolean;
  tenant?: {
    tenantKey: string;
    enabled?: boolean;
    label?: string;
    clientId?: string;
    hostedButtonId?: string;
    merchantEmail?: string;
  };
};

/** Apply the one change in `body`; `config_corrupt` / `invalid_tenant_key` write nothing. */
export async function updatePaypalConfig(
  body: PaypalConfigPutBody,
  actorUserId: string,
  username: string,
): Promise<
  | { error: "config_corrupt" | "invalid_tenant_key" }
  | { config: PaypalEnablementConfig; changed: boolean }
> {
  // Read the WRITE baseline strictly: a CORRUPT file aborts (never clobber an unparseable config
  // with seed defaults + a fabricated audit `before`); a MISSING file mutates on the seed registry
  // with audit before=null (don't log the seed as if it were the prior live config).
  const strict = readPaypalConfigStrict();
  if (strict === "corrupt") {
    return { error: "config_corrupt" };
  }
  const fileExists = strict !== "missing";
  const current = strict === "missing" ? SEED_CONFIG : strict;
  const next: PaypalEnablementConfig = {
    globalKillswitch: current.globalKillswitch,
    perTenant: { ...current.perTenant },
  };

  let action: string | null = null;
  let targetId = "global";
  let note = "";

  if (typeof body.globalKillswitch === "boolean" && body.globalKillswitch !== current.globalKillswitch) {
    next.globalKillswitch = body.globalKillswitch;
    action = body.globalKillswitch ? "paypal.killswitch_on" : "paypal.killswitch_off";
    note = `Global PayPal killswitch ${body.globalKillswitch ? "ENGAGED — every PayPal faucet off" : "released"}`;
  } else if (body.tenant && typeof body.tenant.tenantKey === "string") {
    const key = body.tenant.tenantKey.trim();
    if (!isSafeTenantKey(key)) {
      return { error: "invalid_tenant_key" };
    }
    targetId = key;
    const cur = next.perTenant[key];

    // Collect any credential fields present in the body (a credentials save).
    const cred: Partial<PaypalTenantConfig> = {};
    for (const f of CRED_FIELDS) {
      const v = body.tenant[f];
      if (typeof v === "string") cred[f] = v.trim();
    }
    const enabledPresent = typeof body.tenant.enabled === "boolean";
    const enabled = body.tenant.enabled === true;

    if (!cur) {
      // New tenant entry (add).
      next.perTenant[key] = { enabled: enabledPresent ? enabled : false, ...cred };
      action = "paypal.tenant_added";
      note = `PayPal faucet added for ${cred.label ?? key}`;
    } else if (enabledPresent && enabled !== cur.enabled && Object.keys(cred).length === 0) {
      // Pure enable/disable toggle.
      next.perTenant[key] = { ...cur, enabled };
      action = enabled ? "paypal.tenant_enabled" : "paypal.tenant_disabled";
      note = `PayPal ${enabled ? "enabled" : "disabled"} for ${cur.label ?? key}`;
    } else if (Object.keys(cred).length > 0 || (enabledPresent && enabled !== cur.enabled)) {
      // Credentials upsert (optionally also flipping enabled in the same save).
      next.perTenant[key] = {
        ...cur,
        ...(enabledPresent ? { enabled } : {}),
        ...cred,
      };
      action = "paypal.tenant_config_updated";
      note = `PayPal config updated for ${cred.label ?? cur.label ?? key}`;
    }
  }

  if (!action) {
    // No recognised/effective change — return current state without writing or auditing.
    return { config: current, changed: false };
  }

  writePaypalConfig(next);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action,
    targetType: "paypal_config",
    targetId,
    before: fileExists ? (current as unknown as Record<string, unknown>) : null,
    after: next as unknown as Record<string, unknown>,
    note: `${note}${fileExists ? "" : " (initial config write)"} — by ${username}`,
  });

  return { config: next, changed: true };
}
