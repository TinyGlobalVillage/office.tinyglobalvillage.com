"use client";

// ComponentUpdateModal — Phase 4.6 blast-radius modal (office-sandbox-catalog-mirror).
//
// "Update available → review the blast radius before you apply." For one tenant's overlay of one
// catalog block, previews the 3-way reconciliation (POST /api/sandbox/component-update-apply
// {mode:'preview'}) and shows: the OUTCOME (clean reapply / surgical merge / structural conflict),
// which fields are PRESERVED, which are FLAGGED (dropped/retyped/new), and the BLAST RADIUS (pages
// that render this block). Apply persists the reconciled overlay (mode:'apply'); Ignore dismisses.

import React from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { CancelIcon } from "../icons";
import { Backdrop, Panel, Head, Kicker, H, CloseBtn, OutcomeRow, OutcomePill, Dim, Section, SecLabel, Chips, Chip, FlagRow, FlagDetail, RadiusList, RadiusRow, Actions, GhostBtn, ApplyBtn, Note, OkNote, FailNote } from "./ComponentUpdateModal.styles";

const ENDPOINT = "/api/sandbox/component-update-apply";

export type Preview = {
  outcome: "CLEAN_REAPPLY" | "SURGICAL_MERGE" | "STRUCTURAL_CONFLICT" | "NO_OVERLAY" | "NO_OP";
  classification?: "cosmetic" | "structural";
  message?: string;
  preservedFields?: string[];
  flaggedFields?: { path: string; kind: "dropped" | "retyped" | "added"; detail: string }[];
  blastRadius?: { slug: string; lang: string; site: string; mode: string; title: string; sectionHits: number }[];
  baseSnapshotMissing?: boolean;
  fromVersion?: number | null;
  toVersion?: number;
};

export default function ComponentUpdateModal({
  catalogId,
  site,
  tenantLabel,
  fromVersion,
  toVersion,
  lang = "en",
  onClose,
  onApplied,
}: {
  catalogId: string;
  /** The villager subdomain whose overlay is being rebased (content_overrides.site). */
  site: string;
  tenantLabel: string;
  fromVersion: number;
  toVersion: number;
  lang?: string;
  onClose: () => void;
  onApplied?: () => void;
}) {
  useEscapeToClose({ open: true, onClose });

  const [preview, setPreview] = React.useState<Preview | null>(null);
  const [busy, setBusy] = React.useState(true);
  const [err, setErr] = React.useState<string | null>(null);
  const [applied, setApplied] = React.useState(false);

  const call = React.useCallback(
    async (mode: "preview" | "apply") => {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, catalogId, site, lang, fromVersion, toVersion }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
      return json as Preview & { applied?: boolean };
    },
    [catalogId, site, lang, fromVersion, toVersion],
  );

  React.useEffect(() => {
    let alive = true;
    setBusy(true);
    setErr(null);
    call("preview")
      .then((p) => alive && setPreview(p))
      .catch((e) => alive && setErr((e as Error).message))
      .finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [call]);

  async function apply() {
    setBusy(true);
    setErr(null);
    try {
      await call("apply");
      setApplied(true);
      onApplied?.();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Backdrop onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <Head>
          <div>
            <Kicker>Component update · v{fromVersion} → v{toVersion}</Kicker>
            <H>
              <code>{catalogId}</code> · {tenantLabel}
            </H>
          </div>
          <CloseBtn onClick={onClose} aria-label="Close"><CancelIcon size={14} /></CloseBtn>
        </Head>

        {busy && !preview ? (
          <Note>Computing blast radius…</Note>
        ) : err ? (
          <FailNote>{err}</FailNote>
        ) : applied ? (
          <OkNote>Applied — the tenant overlay is now at v{toVersion}.</OkNote>
        ) : preview ? (
          <>
            <OutcomeRow>
              <OutcomePill $o={preview.outcome}>{outcomeLabel(preview.outcome)}</OutcomePill>
              {preview.classification && <Dim>{preview.classification} change</Dim>}
              {preview.baseSnapshotMissing && <Dim>· no base snapshot (all edits preserved)</Dim>}
            </OutcomeRow>

            {preview.outcome === "NO_OVERLAY" || preview.outcome === "NO_OP" ? (
              <Note>{preview.message ?? "Tenant has no overlay — the new default applies automatically."}</Note>
            ) : (
              <>
                {!!preview.preservedFields?.length && (
                  <Section>
                    <SecLabel>Preserved (your edits carry over)</SecLabel>
                    <Chips>
                      {preview.preservedFields.map((f) => (
                        <Chip key={f} $tone="ok">{f}</Chip>
                      ))}
                    </Chips>
                  </Section>
                )}
                {!!preview.flaggedFields?.length && (
                  <Section>
                    <SecLabel>Needs attention</SecLabel>
                    {preview.flaggedFields.map((f) => (
                      <FlagRow key={f.path}>
                        <Chip $tone={f.kind === "added" ? "info" : "warn"}>{f.kind}</Chip>
                        <code>{f.path}</code>
                        <FlagDetail>{f.detail}</FlagDetail>
                      </FlagRow>
                    ))}
                  </Section>
                )}
                <Section>
                  <SecLabel>Blast radius · {preview.blastRadius?.length ?? 0} page(s) render this block</SecLabel>
                  {preview.blastRadius?.length ? (
                    <RadiusList>
                      {preview.blastRadius.map((p, i) => (
                        <RadiusRow key={`${p.site}/${p.slug}/${p.lang}/${p.mode}/${i}`}>
                          <code>{p.site}</code> /{p.slug} · {p.lang} · {p.mode}
                          {p.title ? ` · ${p.title}` : ""} <Dim>×{p.sectionHits}</Dim>
                        </RadiusRow>
                      ))}
                    </RadiusList>
                  ) : (
                    <Dim>No published pages currently render this block.</Dim>
                  )}
                </Section>
              </>
            )}

            <Actions>
              <GhostBtn onClick={onClose}>Ignore</GhostBtn>
              {preview.outcome !== "NO_OVERLAY" && preview.outcome !== "NO_OP" && (
                <ApplyBtn onClick={apply} disabled={busy}>
                  {busy ? "Applying…" : `Apply → v${toVersion}`}
                </ApplyBtn>
              )}
            </Actions>
          </>
        ) : null}
      </Panel>
    </Backdrop>
  );
}

function outcomeLabel(o: Preview["outcome"]): string {
  switch (o) {
    case "CLEAN_REAPPLY": return "Clean reapply";
    case "SURGICAL_MERGE": return "Surgical merge";
    case "STRUCTURAL_CONFLICT": return "Structural — review needed";
    case "NO_OVERLAY": return "No overlay";
    case "NO_OP": return "Up to date";
  }
}
