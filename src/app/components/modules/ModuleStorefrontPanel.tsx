"use client";

// ModuleStorefrontPanel — Modules → Module Storefront.
//
// The operator desk for the STORE pages every tenant's storefront ships with:
// the order-confirmation page auto-seeded at a store's first product, and the
// product / cart pages members pick in the editor. All three are ordinary
// `shared_templates` rows in the 'storefront' category, so this desk is the
// Template Gallery's harness scoped to that category — list, edit in the real
// tgv.com editor (checkout → compose → Studio overlay "Save to template"),
// preview the live render.
//
// The control that makes it a DESK rather than a gallery is the per-card
// Deploy | Unpublish pillbar (Gio 2026-08-30: "a toggle button that toggles a
// pillbar on each template that says deploy or unpublish"). Deploy = status
// 'published': member-pickable in the editor's new-page picker AND the model
// that governs future seeds (siteBirth reads the published row before the code
// registry). Unpublish = status 'sandbox': hidden from members, and seeds fall
// back to the code-registry default — a store gaining its first product can
// never 404 its confirmation page because a template was pulled. Edits govern
// FUTURE seeds only; a page already stamped into a tenant's site is theirs.
//
// Edit/Preview are plain anchors, never window.open — a blocked popup reads as
// "the button does nothing" (Template Gallery's lesson, kept).
//
// The desk has a SECOND half, behind the Product Funnels button: the
// platform-canon funnel templates (Gio 2026-09-01 — "it belongs on its own modal
// on module storefront on office as product funnels", and that modal "manages
// the platform-canon funnel templates"). Store pages are what a tenant's store
// LOOKS like; funnels are the order a customer walks through it. Same module,
// same desk, different question — hence one panel with a modal, not two tiles.

import { useCallback, useEffect, useMemo, useState } from "react";

import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import ContainerModal from "@tgv/module-storefront/components/ContainerModal";
import CanonFunnelsPanel from "@tgv/module-storefront/components/CanonFunnelsPanel";
import TransferFunnelGuide from "@tgv/module-domain-console/components/TransferFunnelGuide";

import { rgb } from "../../theme";
import { EyeIcon } from "../icons";
import { DeskBar, DeskBlurb, FunnelsButton, Grid, Card, CardTitleRow, CardTitle, StatusChip, Thumb, NoThumb, CardMeta, CardDesc, CardActions, ActionLink, PillWrap, Note, FootNote, ErrorBox } from "./ModuleStorefrontPanel.styles";

type Template = {
  id: string;
  templateId: string;
  label: string;
  description: string;
  category: string;
  tags: string[];
  thumbnail: string | null;
  suggestedSlug: string;
  status: "sandbox" | "published" | "submitted";
  updatedAt: string;
};

const TGV_BASE =
  process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com";
const LANG = "en";

/** Thumbnails are stored as tgv.com-relative paths — Office is a different
 *  origin, so absolutise them (same helper as TemplateGalleryPanel). */
function thumbnailUrl(thumbnail: string | null): string | null {
  if (!thumbnail) return null;
  if (/^https?:\/\//i.test(thumbnail)) return thumbnail;
  return `${TGV_BASE}${thumbnail.startsWith("/") ? "" : "/"}${thumbnail}`;
}

/** What each well-known template actually GOVERNS — the seed-role line under
 *  the card. Unknown ids (an operator-authored fourth store page) fall through
 *  to the row's own description alone. */
const SEED_ROLE: Record<string, string> = {
  "default-confirmation":
    "Auto-seeded as /confirmation the moment a store creates its first product.",
  "default-product":
    "The store catalog page members pick in the editor — sells from the site it lands on.",
  "default-cart":
    "The full-page cart & checkout members pick in the editor.",
};

export default function ModuleStorefrontPanel() {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [funnelsOpen, setFunnelsOpen] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      // ALL statuses — an unpublished template must stay visible here, or
      // Unpublish would make a card vanish with no way to deploy it back.
      const r = await fetch("/api/editor/shared-templates?status=all", {
        cache: "no-store",
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setTemplates((j.templates as Template[]) ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load templates");
      setTemplates([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const storePages = useMemo(
    () => (templates ?? []).filter((t) => t.category === "storefront"),
    [templates],
  );

  const setStatus = useCallback(
    async (t: Template, status: "published" | "sandbox") => {
      if (busyId) return;
      setBusyId(t.templateId);
      setError(null);
      try {
        const r = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(t.templateId)}/status`,
          {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ status }),
          },
        );
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
        await load();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Status change failed");
      } finally {
        setBusyId(null);
      }
    },
    [busyId, load],
  );

  const editHref = (t: Template) =>
    `${TGV_BASE}/${LANG}/editor/template/${encodeURIComponent(t.templateId)}`;
  const previewHref = (t: Template) =>
    `${TGV_BASE}/${LANG}/preview/template/${encodeURIComponent(t.templateId)}`;

  return (
    <>
      {/* The desk's other half. A button rather than a second tile: funnels and
          store pages are the same module's two questions, and an operator who
          opens one usually wants the other in reach. */}
      <DeskBar>
        <DeskBlurb>
          Store pages below. The order a customer walks them in lives in
          <strong> Product Funnels</strong>.
        </DeskBlurb>
        <FunnelsButton type="button" onClick={() => setFunnelsOpen(true)}>
          Product Funnels
        </FunnelsButton>
      </DeskBar>

      {funnelsOpen && (
        <ContainerModal
          title="Product Funnels"
          accentRgb={rgb.violet}
          onClose={() => setFunnelsOpen(false)}
        >
          {/* The worked example first — a real funnel, wired to real sends,
              shown before the abstract editor for making more of them. Its
              rows link into the email workbench by campaign key; Office reads
              that key back off the URL (see SystemEmailCampaigns). */}
          <TransferFunnelGuide
            onOpenCampaign={(key: string) => {
              window.location.href = `/dashboard/email-campaigns?campaign=${encodeURIComponent(key)}`;
            }}
          />
          <CanonFunnelsPanel apiBase="/api/storefront" />
        </ContainerModal>
      )}

      {error && <ErrorBox role="alert">{error}</ErrorBox>}

      {templates === null && <Note>Loading store pages…</Note>}

      {templates !== null && storePages.length === 0 && (
        <Note>
          No storefront templates in the gallery yet. They arrive with the
          shared-templates seed (default-confirmation, default-product,
          default-cart) — or compose one in the Template Gallery with category
          &ldquo;storefront&rdquo; and it appears here.
        </Note>
      )}

      {storePages.length > 0 && (
        <Grid>
          {storePages.map((t) => {
            const thumb = thumbnailUrl(t.thumbnail);
            const isLive = t.status === "published";
            const busy = busyId === t.templateId;
            const role = SEED_ROLE[t.templateId];
            return (
              <Card key={t.templateId}>
                <CardTitleRow>
                  <CardTitle title={t.label}>{t.label}</CardTitle>
                  <StatusChip $live={isLive}>
                    {isLive ? "Deployed" : "Unpublished"}
                  </StatusChip>
                </CardTitleRow>

                {/* The card body opens the REAL tgv.com editor on this
                    template — clicking a template in a desk means editing it. */}
                <Thumb
                  href={editHref(t)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Edit ${t.label}`}
                  $busy={busy}
                >
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumb} alt="" loading="lazy" />
                  ) : (
                    <NoThumb>No preview</NoThumb>
                  )}
                </Thumb>

                <CardMeta>
                  {t.templateId} · seeds <code>/{t.suggestedSlug}</code>
                </CardMeta>
                <CardDesc title={t.description}>
                  {role ?? t.description}
                </CardDesc>

                <CardActions>
                  <ActionLink
                    href={editHref(t)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Edit in the editor →
                  </ActionLink>
                  <ActionLink
                    href={previewHref(t)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <EyeIcon size={12} /> Preview
                  </ActionLink>
                </CardActions>

                {/* The ruling control. PillBar has no disabled prop, so the
                    wrapper parks the pointer while a flip is in flight. */}
                <PillWrap $busy={busy} aria-busy={busy}>
                  <PillBar
                    fill
                    accent={rgb.violet}
                    ariaLabel={`Deployment for ${t.label}`}
                    active={isLive ? "published" : "sandbox"}
                    onChange={(k: string) => {
                      if (k === "published" && !isLive) void setStatus(t, "published");
                      if (k === "sandbox" && isLive) void setStatus(t, "sandbox");
                    }}
                    segments={[
                      { key: "published", label: "Deploy" },
                      { key: "sandbox", label: "Unpublish" },
                    ]}
                  />
                </PillWrap>
              </Card>
            );
          })}
        </Grid>
      )}

      {storePages.length > 0 && (
        <FootNote>
          Deployed = members can pick it in their editor, and it governs what
          future stores are seeded with. Unpublished = hidden from members;
          seeds fall back to the built-in default, so a new store never lands
          on a missing page. Edits reach future seeds only — pages already on
          a tenant&apos;s site are never retouched.
        </FootNote>
      )}
    </>
  );
}
