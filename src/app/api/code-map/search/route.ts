// GET /api/code-map/search?q=&kind=&app=&lane=&limit=&offset= — staff. Empty q + filters = browse.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { codeMap, type CodeMapEntry } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE = /^[\w@./,\- ]{1,80}$/;

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const p = req.nextUrl.searchParams;
  const q = (p.get("q") ?? "").slice(0, 200);
  const args = ["query", "--", ...q.split(/\s+/).filter(Boolean)];
  const opts: string[] = [];
  for (const [flag, key] of [["-k", "kind"], ["-a", "app"], ["-l", "lane"]] as const) {
    const v = p.get(key);
    if (v && SAFE.test(v)) opts.push(flag, v);
  }
  const limit = Math.min(Math.max(Number(p.get("limit")) || 40, 1), 200);
  const offset = Math.max(Number(p.get("offset")) || 0, 0);
  opts.push("-n", String(limit), "--offset", String(offset));
  try {
    // options first, then `--`, then the words: a word can never be read as a flag
    const out = await codeMap<{ total: number; results: CodeMapEntry[]; updated_at?: string }>(["query", ...opts, ...args.slice(1)]);
    return NextResponse.json({ ok: true, ...out });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
