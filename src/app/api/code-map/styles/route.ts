// System Atlas — a queryable view over the style tables already stored in the Code Map DB.
// No second style index is created. `styles.py` remains the collector; this route shapes its
// snapshot for the Atlas' token, style-use, render-edge and dashboard-consumer panes.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { codeMap } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;
type StyleExport = {
  styles_at?: string;
  meta?: Record<string, string>;
  style_uses?: Row[];
  style_tokens?: Row[];
  style_atoms?: Row[];
  render_edges?: Row[];
  tab_panels?: Row[];
  components?: Row[];
};
type AtlasStyleRow = {
  kind: "use" | "token" | "atom" | "render" | "panel" | "component";
  name: string;
  path: string;
  line?: number | null;
  summary: string;
  uses?: number;
  data: Row;
};

const text = (row: Row, key: string) => (row[key] == null ? "" : String(row[key]));
const safePath = (s: string) => !!s && s.length <= 240 && /^[\w@./,-]+$/.test(s) && !s.split("/").includes("..");

function toRows(data: StyleExport, pathPrefix: string): AtlasStyleRow[] {
  const uses = data.style_uses ?? [];
  const tokenNames = new Set(uses.map((r) => text(r, "name")).filter(Boolean));
  const atomNames = new Set(
    uses.filter((r) => text(r, "kind") === "atom").map((r) => text(r, "name")).filter(Boolean),
  );
  const componentRows = (data.components ?? []).filter((r) => !pathPrefix || text(r, "path").startsWith(pathPrefix));
  for (const c of componentRows) {
    for (const key of ["tokens", "theme", "atoms", "styled", "literals"]) {
      const values = c[key];
      if (Array.isArray(values)) for (const value of values) if (typeof value === "string") tokenNames.add(value);
    }
  }

  return [
    ...uses.map((r): AtlasStyleRow => ({
      kind: "use", name: text(r, "name") || text(r, "component") || "Style use", path: text(r, "path"),
      line: typeof r.line === "number" ? r.line : null,
      summary: [text(r, "kind"), text(r, "component"), text(r, "prop"), text(r, "detail")].filter(Boolean).join(" · "), data: r,
    })),
    ...(data.style_tokens ?? [])
      .filter((r) => !pathPrefix || tokenNames.has(text(r, "name")) || text(r, "defined_in").startsWith(pathPrefix))
      .map((r): AtlasStyleRow => ({
        kind: "token", name: text(r, "name"), path: text(r, "defined_in"),
        line: typeof r.line === "number" ? r.line : null,
        summary: [text(r, "kind"), text(r, "value")].filter(Boolean).join(" · "),
        uses: typeof r.uses === "number" ? r.uses : undefined, data: r,
      })),
    ...(data.style_atoms ?? [])
      .filter((r) => !pathPrefix || atomNames.has(text(r, "name")) || text(r, "defined_in").startsWith(pathPrefix))
      .map((r): AtlasStyleRow => ({
        kind: "atom", name: text(r, "name"), path: text(r, "defined_in"),
        line: typeof r.line === "number" ? r.line : null,
        summary: [text(r, "kind"), text(r, "import_path"), text(r, "vocab")].filter(Boolean).join(" · "),
        uses: typeof r.uses === "number" ? r.uses : undefined, data: r,
      })),
    ...(data.render_edges ?? [])
      .filter((r) => !pathPrefix || text(r, "parent_path").startsWith(pathPrefix) || text(r, "child_path").startsWith(pathPrefix))
      .map((r): AtlasStyleRow => ({
        kind: "render", name: text(r, "child_name") || "Rendered child", path: text(r, "parent_path"),
        line: typeof r.line === "number" ? r.line : null,
        summary: [text(r, "parent_component"), text(r, "child_path")].filter(Boolean).join(" → "), data: r,
      })),
    ...(data.tab_panels ?? [])
      .filter((r) => !pathPrefix || text(r, "host_path").startsWith(pathPrefix) || text(r, "panel_path").startsWith(pathPrefix))
      .map((r): AtlasStyleRow => ({
        kind: "panel", name: text(r, "label") || text(r, "key"), path: text(r, "panel_path") || text(r, "host_path"),
        summary: [text(r, "host_path"), text(r, "parent_key"), text(r, "view_family")].filter(Boolean).join(" · "), data: r,
      })),
    ...componentRows.map((r): AtlasStyleRow => ({
      kind: "component", name: text(r, "component") || "Component", path: text(r, "path"),
      summary: ["tokens", "theme", "atoms", "styled", "literals", "renders"]
        .map((key) => `${key}: ${Array.isArray(r[key]) ? (r[key] as unknown[]).length : Number(r[key] ?? 0)}`)
        .join(" · "), data: r,
    })),
  ];
}

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const params = req.nextUrl.searchParams;
  const rawPath = (params.get("path") ?? "").trim().replaceAll("\\", "/");
  if (rawPath && !safePath(rawPath)) return NextResponse.json({ ok: false, error: "invalid_path" }, { status: 400 });
  const pathPrefix = rawPath ? `${rawPath.replace(/\/+$/, "")}/` : "";
  const query = (params.get("q") ?? "").slice(0, 160).toLowerCase();
  const requestedKind = params.get("kind") ?? "";
  const allowedKinds = new Set(["use", "token", "atom", "render", "panel", "component"]);
  const kind = allowedKinds.has(requestedKind) ? requestedKind : "";
  const limit = Math.min(Math.max(Number(params.get("limit")) || 60, 1), 160);
  const offset = Math.max(Number(params.get("offset")) || 0, 0);

  try {
    const args = ["styles", "--json", ...(rawPath ? ["--path", rawPath] : [])];
    const data = await codeMap<StyleExport>(args);
    const rows = toRows(data, pathPrefix).filter((row) => {
      if (kind && row.kind !== kind) return false;
      if (!query) return true;
      const haystack = `${row.kind} ${row.name} ${row.path} ${row.summary} ${JSON.stringify(row.data)}`.toLowerCase();
      return haystack.includes(query);
    });
    rows.sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
    return NextResponse.json({
      ok: true, styles_at: data.styles_at ?? "", meta: data.meta ?? {}, total: rows.length,
      results: rows.slice(offset, offset + limit),
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
