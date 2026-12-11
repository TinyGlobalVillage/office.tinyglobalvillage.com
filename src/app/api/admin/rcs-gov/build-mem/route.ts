// GET   /api/admin/rcs-gov/build-mem — every app's build memory limit, last peak, clean-build peak
// PATCH /api/admin/rcs-gov/build-mem — margin, warn line, ceiling, clean retry, the 5am routine's switches + who it tells, the cmux memory cap, its ceiling and the quiet time (clamped)
//
// The numbers come from mono utils/scripts/build-pipeline/build-mem.mjs, which records every build;
// this route reads them and edits the settings. See src/lib/rcs-gov/build-mem-state.ts.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { readBuildMem, writeBuildMemConfig, BUILD_MEM_TUNABLE, type BuildMemConfig } from "@/lib/rcs-gov/build-mem-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json(readBuildMem());
}

export async function PATCH(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const f of BUILD_MEM_TUNABLE) if (f in o) patch[f] = o[f];
  const before = readBuildMem().config;
  let next;
  try {
    next = writeBuildMemConfig(patch as Partial<BuildMemConfig>);
  } catch (e) {
    logHardeningAction({ action: "rcs-gov.build-mem.update", user: gate.username, success: false, details: (e as Error).message });
    return NextResponse.json({ error: `Could not write the settings: ${(e as Error).message}` }, { status: 500 });
  }
  const changed = BUILD_MEM_TUNABLE.filter((f) => before[f] !== next.config[f]);
  if (changed.length) {
    logHardeningAction({
      action: "rcs-gov.build-mem.update",
      target: null,
      user: gate.username,
      success: true,
      details: Object.fromEntries(changed.map((f) => [f, `${before[f]} → ${next.config[f]}`])),
    });
  }
  return NextResponse.json(next);
}
