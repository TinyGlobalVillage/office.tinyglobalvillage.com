"use client";
// MigrationReviewModal — Utils → Migrations → Migration review (t318, the pixel-perfect migration).
//
// The staff desk between the pixel engine and going live: every quote / job awaiting review, its fidelity,
// halts and cost; the original site beside the staging preview; and the three decisions — Approve (onto a
// target site), Rerun (a job goes back to intake and the pixel worker is re-spawned) or Reject (the note is
// what the customer sees). Everything goes through /api/migrate/review, which drives the engine's review CLI.

import { useCallback, useEffect, useMemo, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import HardeningControlModal, { type HCMSection } from "../hardening/HardeningControlModal";
import { colors, rgb } from "../../theme";

type Halt = { slug?: string; face?: string; y0?: number; y1?: number; reason?: string };
type PageRef = string | { slug?: string; pass?: boolean; faces?: { desktop?: number; tablet?: number; mobile?: number } };
type Item = {
  kind: "quote" | "job";
  id: string;
  status?: string;
  sourceUrl?: string;
  stagingSite?: string | null;
  targetSite?: string | null;
  fidelity?: number | null;
  halts?: Halt[];
  pages?: PageRef[] | number;
  costUsd?: number | null;
  clientName?: string;
  createdAt?: string;
};

const TGV_BASE = process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com";

const slugOfPage = (p: PageRef): string => (typeof p === "string" ? p : p.slug ?? "");
/** "home · pass · d 96% t 91% m 88%" — the page's verdict and per-device fidelity. */
function pageLabel(p: PageRef): string {
  if (typeof p === "string") return p;
  const pct = (n?: number) => (typeof n === "number" ? `${Math.round(n * 100)}%` : "–");
  const f = p.faces;
  const faces = f ? ` · d ${pct(f.desktop)} t ${pct(f.tablet)} m ${pct(f.mobile)}` : "";
  const verdict = p.pass === undefined ? "" : p.pass ? " · pass" : " · FAIL";
  return `${p.slug ?? "?"}${verdict}${faces}`;
}
const fmtFidelity = (f: number | null | undefined) =>
  typeof f === "number" ? `${Math.round(f <= 1 ? f * 100 : f)}%` : "—";

/** The original page's URL: the source origin + the page's slug (the slug "/" or "" is the home page). */
function originalUrl(source: string | undefined, slug: string): string | null {
  if (!source) return null;
  try {
    const u = new URL(source);
    const clean = slug.replace(/^\/+/, "");
    return clean && clean !== "home" ? new URL(`/${clean}`, u.origin).toString() : u.toString();
  } catch {
    return null;
  }
}

const box = {
  border: "1px solid var(--t-border)", borderRadius: 10, padding: "0.75rem",
  display: "flex", flexDirection: "column", gap: "0.5rem",
} as const;
const muted = { color: "var(--t-textFaint)", fontSize: "0.78rem" } as const;
const frame = { width: "100%", height: "60vh", border: "1px solid var(--t-border)", borderRadius: 8, background: "#fff" } as const; // colour-literal: framed third-party pages assume a white canvas behind them
const inputStyle = {
  background: "var(--t-inputBg)", border: "1px solid var(--t-border)", color: "var(--t-text)",
  borderRadius: 6, padding: "0.4rem 0.55rem", fontSize: "0.82rem", width: "100%", font: "inherit",
} as const;

export default function MigrationReviewModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [env, setEnv] = useState<"live" | "test">("live");
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [slug, setSlug] = useState<string>("");
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/migrate/review?env=${env}`, { cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setErr(null);
      setItems(((j.items ?? j.queue ?? []) as Item[]).filter((x) => x && x.id));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't load the review queue.");
      setItems([]);
    }
  }, [env]);
  // Load on open and when the environment changes (state is only set after the fetch resolves).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const item = useMemo(() => (items ?? []).find((x) => x.id === sel) ?? null, [items, sel]);
  const pages = useMemo(
    () => (Array.isArray(item?.pages) ? item.pages.map((p) => ({ slug: slugOfPage(p), label: pageLabel(p) })).filter((p) => p.slug) : []),
    [item],
  );

  const pick = (it: Item) => {
    setSel(it.id);
    setTarget(it.targetSite ?? "");
    setNote("");
    setDone(null);
    setPreviewPath(null);
    setSlug(Array.isArray(it.pages) && it.pages.length ? slugOfPage(it.pages[0]) : "");
  };

  // Resolve the staging preview path for the chosen page.
  useEffect(() => {
    const site = item?.stagingSite;
    if (!site) return;
    let alive = true;
    const q = new URLSearchParams({ preview: site, ...(slug ? { slug } : {}) });
    fetch(`/api/migrate/review?${q}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => { if (alive) setPreviewPath(typeof j?.path === "string" ? j.path : null); })
      .catch(() => { if (alive) setPreviewPath(null); });
    return () => { alive = false; };
  }, [item?.stagingSite, slug]);

  const decide = async (action: "approve" | "rerun" | "reject") => {
    if (!item) return;
    if (action === "reject" && !note.trim()) return setErr("Write the note the customer will see before rejecting.");
    if (action === "approve" && !window.confirm(`Approve ${item.clientName ?? item.sourceUrl ?? item.id}${target ? ` onto ${target}` : ""}? This also switches on the dashboard features the old site needed.`)) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/migrate/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, kind: item.kind, id: item.id, target: target.trim() || undefined, note: note.trim() || undefined }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setDone(action === "approve" ? "Approved." : action === "reject" ? "Rejected — the customer sees your note." : j.respawned ? "Rerun started." : "Rerun recorded.");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "That didn't go through.");
    } finally {
      setBusy(false);
    }
  };

  const original = item ? originalUrl(item.sourceUrl, slug) : null;
  const previewUrl = previewPath ? `${TGV_BASE}${previewPath.startsWith("/") ? "" : "/"}${previewPath}` : null;

  const Queue = (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <PillBar
        ariaLabel="Environment"
        kind="choice"
        active={env}
        onChange={(k: string) => { setEnv(k as "live" | "test"); setSel(null); setItems(null); }}
        segments={[{ key: "live", label: "Live" }, { key: "test", label: "Test" }]}
      />
      {err && <div role="alert" style={{ color: colors.red, fontSize: "0.8rem", whiteSpace: "pre-wrap" }}>{err}</div>}
      {items === null && <div style={muted}>Loading…</div>}
      {items?.length === 0 && !err && <div style={muted}>Nothing waiting for review.</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(15rem, 1fr))", gap: "0.5rem" }}>
        {(items ?? []).map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => pick(it)}
            style={{
              ...box, textAlign: "left", cursor: "pointer", font: "inherit", color: "var(--t-text)",
              background: it.id === sel ? `rgba(${rgb.cyan},0.1)` : "transparent",
              borderColor: it.id === sel ? `rgba(${rgb.cyan},0.6)` : undefined,
            }}
          >
            <strong style={{ fontSize: "0.85rem" }}>{it.clientName ?? it.sourceUrl ?? it.id}</strong>
            <span style={muted}>
              {it.kind} · fidelity {fmtFidelity(it.fidelity)} · {it.halts?.length ?? 0} halts
              {typeof it.costUsd === "number" ? ` · $${it.costUsd.toFixed(2)}` : ""}
            </span>
            {it.status && <span style={muted}>{it.status}</span>}
          </button>
        ))}
      </div>
    </div>
  );

  const Detail = !item ? (
    <div style={muted}>Pick an item above to compare it with the original.</div>
  ) : (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center", fontSize: "0.8rem" }}>
        <span>{item.sourceUrl}</span>
        <span style={muted}>staging {item.stagingSite ?? "—"}</span>
        <span style={muted}>fidelity {fmtFidelity(item.fidelity)}</span>
        {typeof item.costUsd === "number" && <span style={muted}>cost ${item.costUsd.toFixed(2)}</span>}
        {pages.length > 0 && (
          <select style={{ ...inputStyle, width: "auto" }} value={slug} onChange={(e) => setSlug(e.target.value)} aria-label="Page">
            {pages.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
          </select>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span style={muted}>Original {original && <a href={original} target="_blank" rel="noreferrer">open ↗</a>}</span>
          {original ? <iframe title="Original" src={original} style={frame} sandbox="allow-same-origin allow-scripts" /> : <div style={muted}>No source URL.</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <span style={muted}>Preview {previewUrl && <a href={previewUrl} target="_blank" rel="noreferrer">open ↗</a>}</span>
          {previewUrl ? <iframe title="Preview" src={previewUrl} style={frame} /> : <div style={muted}>{item.stagingSite ? "Resolving the preview…" : "No staging site yet."}</div>}
        </div>
      </div>
      <div style={box}>
        <strong style={{ fontSize: "0.8rem" }}>Halts ({item.halts?.length ?? 0})</strong>
        {(item.halts ?? []).length === 0 && <span style={muted}>No halts.</span>}
        <ol style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.78rem" }}>
          {(item.halts ?? []).map((h, i) => (
            <li key={i}>
              <button type="button" onClick={() => h.slug && setSlug(h.slug)} style={{ all: "unset", cursor: h.slug ? "pointer" : "default" }}>
                <code>{h.slug ?? "?"}</code>{h.face ? ` · ${h.face}` : ""}
                {typeof h.y0 === "number" ? ` · y ${Math.round(h.y0)}–${Math.round(h.y1 ?? h.y0)}` : ""}
                {h.reason ? ` — ${h.reason}` : ""}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "0.6rem" }}>
        <label style={{ ...muted, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          Target site (on approve)
          <input style={inputStyle} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="site key" />
        </label>
        <label style={{ ...muted, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          Note (the customer sees this on reject / rerun)
          <input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
        </label>
      </div>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
        <NeonButton strong disabled={busy} onClick={() => void decide("approve")}>Approve</NeonButton>
        <NeonButton disabled={busy} onClick={() => void decide("rerun")}>Rerun</NeonButton>
        <NeonButton tone="danger" disabled={busy} onClick={() => void decide("reject")}>Reject</NeonButton>
        {done && <span style={muted}>{done}</span>}
      </div>
    </div>
  );

  const sections: HCMSection[] = [
    {
      id: "queue",
      title: "Review queue",
      qmbm:
        "Pixel migrations stop here before going live. Each quote or job shows its fidelity, halts and cost. " +
        "Live is real customers; Test is the engine's test runs.",
      body: Queue,
    },
    {
      id: "compare",
      title: "Original vs preview",
      qmbm:
        "The original page beside the staging preview. Pick a page, or click a halt to jump to its page. " +
        "Approve publishes onto the target site; Rerun sends a job back through the pixel engine; Reject " +
        "closes it with your note, which the customer sees. Some sites refuse to be framed — use open ↗.",
      body: Detail,
    },
  ];

  return (
    <HardeningControlModal
      title="Migration review"
      subtitle="Approve, rerun or reject pixel migrations before they go live."
      onClose={onClose}
      sections={sections}
    />
  );
}
