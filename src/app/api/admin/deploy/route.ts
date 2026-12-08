/**
 * The operator's door onto a new village (plan 13b).
 *
 * This route used to write a `villager_sites` row and stop, with a TODO about
 * dispatching to the deploy engine — which read as half-built, and was. Under
 * the pooled model it isn't: one renderer serves every village by hostname, so
 * creating a site IS writing rows. The row registers the tenant; the home page
 * stamp gives the subdomain something to serve. Nothing is composed, nothing is
 * provisioned, nothing is deployed, and the site answers on the wildcard the
 * moment both rows exist.
 *
 * GET  → { templates }  the home templates an operator can start a site with
 * POST → { ok, deployId, price, home }
 */
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import {
  ClientSpecSchema,
  validateModuleCompatibility,
  getPrice,
} from "@tgv/module-registry";
import { listDefaultTemplates } from "@tgv/module-component-library/page-templates";
import { createVillagerSite } from "@/lib/villagers/create-site.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({
    templates: listDefaultTemplates()
      .filter((t) => t.category === "home")
      .map((t) => ({
        id: t.id,
        label: t.label,
        description: t.description,
        tags: t.tags ?? [],
        sectionCount: t.sections.length,
      })),
  });
}

export async function POST(req: NextRequest) {
  // Member-aware admin gate (the legacy NextAuth auth() was retired 2026-06-05
  // and returns null in prod). requireAdmin also enforces role==="admin".
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ClientSpecSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "validation",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const spec = parsed.data;
  // Not part of ClientSpec — the operator's starting design, carried alongside
  // it. ClientSpecSchema is a plain z.object, so the extra key is stripped from
  // `spec` rather than rejected; read it off the raw body.
  const templateId = (body as { templateId?: unknown })?.templateId;

  const compat = validateModuleCompatibility(spec);
  if (!compat.ok) {
    return NextResponse.json(
      { ok: false, error: compat.reason, offending: compat.offending },
      { status: 400 },
    );
  }

  const price = getPrice(spec);

  // Preview/test lane (the "Admin Wizard" convention): ?env=test marks this member as a test-lane
  // tenant (Stripe TEST + OpenSRS Horizon + *.test subdomains, filtered out of live dashboards,
  // torn down by the teardown button). Defaults to the live lane.
  const env = new URL(req.url).searchParams.get("env") === "test" ? "test" : "live";

  const created = await createVillagerSite(spec, templateId, env, gate.username);
  if (created.kind === "conflict") {
    return NextResponse.json({ ok: false, error: created.error }, { status: 409 });
  }
  if (created.kind === "db_error") {
    return NextResponse.json({ ok: false, error: created.error }, { status: 500 });
  }
  const row = { id: created.id };
  const home = created.home;

  console.log("[admin/deploy] created villager site", {
    id: row.id,
    by: gate.username,
    clientName: spec.clientName,
    subdomain: spec.subdomain,
    vertical: spec.vertical,
    tier: spec.tier,
    home,
    monthlyUsd: price.monthlyUsd,
    oneTimeUsd: price.oneTimeUsd,
  });

  return NextResponse.json({
    ok: true,
    deployId: row.id,
    status: "pending",
    price,
    home,
    note:
      home === "first" || home === "replaced"
        ? "Village registered and its home page published — it serves on the wildcard subdomain now."
        : home === "exists"
          ? "Village registered. Its subdomain already had a published home page, which was left alone."
          : home === "skipped"
            ? "Village registered. No subdomain given, so no home page was stamped."
            : "Village registered, but the home page could not be stamped — pick a template from the editor.",
  });
}
