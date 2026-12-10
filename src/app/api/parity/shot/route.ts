// GET /api/parity/shot?col=<column>&row=<row[@device]>&which=shot|approved — staff. One cell's picture from the
// screen map: the latest shot a rig left, or the approved picture it is held to. Names are plain slugs (readShot
// refuses anything else), so this can only ever read a PNG under the parity folder.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { readShot } from "@/lib/parity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const q = req.nextUrl.searchParams;
  const png = await readShot(q.get("col") ?? "", q.get("row") ?? "", q.get("which") === "approved" ? "approved" : "shot");
  if (!png) return NextResponse.json({ ok: false, error: "no picture" }, { status: 404 });
  return new NextResponse(new Uint8Array(png), { headers: { "content-type": "image/png", "cache-control": "private, no-store" } });
}
