// GET HQ's "Bring a neighbour" suggestions (pending first) — proxied to HQ over the internal-secret seam.
// Approve / decline go through the parent route's POST ops (suggestion.approve, suggestion.decline).
import type { NextRequest } from "next/server";
import { proxyPromo } from "@/lib/promo-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = (req: NextRequest) =>
  proxyPromo(req, { path: "/api/user/admin/invite-codes?view=suggestions", method: "GET" });
