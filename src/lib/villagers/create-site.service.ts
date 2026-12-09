// Operator site creation (plan 13b): register a villager_sites row and stamp its home page. Under the
// pooled model creating a site IS writing rows — nothing is composed, provisioned or deployed. Moved
// out of api/admin/deploy/route.ts verbatim (t359, split-rules R7).
import "server-only";
import type { ClientSpec } from "@tgv/module-registry";
import { stampHomePage } from "@tgv/module-page-editor/kit/server/siteBirth";
import { db, schema } from "@/lib/db-drizzle";
import { pgPool } from "@/lib/pg-pool";

export type HomeStamp = "first" | "replaced" | "exists" | "skipped" | "failed";

export type CreateVillagerSiteResult =
  | { kind: "conflict"; error: string }
  | { kind: "db_error"; error: string }
  | { kind: "created"; id: string; home: HomeStamp };

/**
 * Insert the villager_sites row (LIVE at once — the wildcard subdomain is instantly routable) and,
 * best-effort, stamp a home page on the subdomain without overwriting an existing one.
 */
export async function createVillagerSite(
  spec: ClientSpec,
  templateId: unknown,
  env: "test" | "live",
  username: string,
): Promise<CreateVillagerSiteResult> {
  let row: { id: string } | undefined;
  try {
    [row] = await db
      .insert(schema.villagerSites)
      .values({
        env,
        clientName: spec.clientName,
        domain: spec.domain,
        subdomain: spec.subdomain,
        vertical: spec.vertical,
        tier: spec.tier,
        // The record of what this village bought. Nothing is switched on in a
        // dashboard here, because an operator-created village has no owner yet:
        // dashboard_features is keyed by person, and there is no person. These
        // modules become tabs at the moment a member is attached — the seed runs
        // in HQ's applySelectedTemplate (plan 19), which reads this column back.
        modules: spec.modules,
        storageGb: spec.storageGB,
        customFlag: spec.customFlag,
        customDescription: spec.customDescription,
        contact: spec.contact,
        branding: spec.branding,
        stripeMode: "connect_v2",
        // LIVE, not pending. 'pending' means "waiting for Stripe" on the signup
        // path, and nothing advances it here — an operator-created village would
        // sit pending forever. A *.tinyglobalvillage.com subdomain is instantly
        // routable via wildcard DNS + the renderer's host match, so there is
        // nothing to wait for. Same reasoning as provisionSite() on HQ.
        deployStatus: "live",
        deployedAt: new Date(),
      })
      .returning({ id: schema.villagerSites.id });
  } catch (e: unknown) {
    // Map DB-level failures to a clear message — otherwise the wizard just shows a
    // bare "HTTP 500" and the operator can't tell what went wrong. The two unique
    // indexes are villager_sites_domain_key (domain) and villager_sites_subdomain_env_key (env, subdomain).
    const pg = e as { code?: string; constraint?: string; detail?: string };
    if (pg?.code === "23505") {
      if (pg.constraint === "villager_sites_domain_key") {
        return {
          kind: "conflict",
          error: `The domain "${spec.domain}" is already registered to another client. Use a different domain.`,
        };
      }
      if (pg.constraint === "villager_sites_subdomain_env_key") {
        return {
          kind: "conflict",
          error: `The subdomain "${spec.subdomain}" is already taken in the ${env} lane. Choose a different subdomain.`,
        };
      }
      return { kind: "conflict", error: "This client conflicts with an existing record (duplicate value)." };
    }
    console.error("[admin/deploy] insert failed", {
      code: pg?.code,
      constraint: pg?.constraint,
      detail: pg?.detail,
      message: e instanceof Error ? e.message : String(e),
    });
    return {
      kind: "db_error",
      error: "Could not save the client — a database error occurred. Check the server logs.",
    };
  }

  if (!row) {
    console.error("[admin/deploy] insert returned no row");
    return { kind: "db_error", error: "Could not save the client — the database returned no record." };
  }

  // Give the subdomain something to serve. `overwrite: false` — if this name
  // already has a published home page it belongs to a live tenant, and an
  // operator re-submitting the create form must never repaint it. (The version
  // ledger would make that recoverable; it should still not happen silently.)
  //
  // Best-effort, deliberately: the tenant is registered either way, and an
  // operator who sees `home: "exists"` or a stamp error can pick a template from
  // the editor. Failing the whole creation because a starting design didn't
  // apply would be the worse trade.
  let home: HomeStamp = "skipped";
  if (spec.subdomain) {
    try {
      const stamped = await stampHomePage(pgPool, {
        site: spec.subdomain,
        templateId: typeof templateId === "string" ? templateId : null,
        vertical: spec.vertical,
        actor: username,
      });
      home = stamped.ok ? stamped.version : stamped.reason === "exists" ? "exists" : "failed";
    } catch (e) {
      home = "failed";
      console.error("[admin/deploy] home page stamp failed", {
        subdomain: spec.subdomain,
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return { kind: "created", id: row.id, home };
}
