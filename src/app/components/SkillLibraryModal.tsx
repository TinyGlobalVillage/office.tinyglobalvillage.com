"use client";

/**
 * Skill Library — lists every TGV skill (from ~/.claude/SKILLS.md / skills repo)
 * as an ADDM (Accordion Dropdown). Clicking the row toggles
 * expansion; the Lightswitch toggles "skill enabled" (purely UI today —
 * skill enablement isn't yet wired to the agent system, so this is a
 * forward-compatible affordance).
 *
 * Click a skill card → fetches its INDEX.md from the skills repo + renders.
 */

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "../theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalSubtitle,
  ModalBody,
  CloseBtn,
} from "../styled";
import { renderMarkdown } from "@/lib/markdown";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { AddmWrap, AddmHeader, AddmLabel, AddmBlurb, StatusBadge, SkillSwitchTrack, SkillSwitchThumb, AddmBody, Article, LoadingNote } from "./SkillLibraryModal.styles";

type SkillEntry = {
  slug: string;
  title: string;
  blurb: string;
  status: "live" | "in progress" | "planned";
};

// Hardcoded for V1 — matches ~/.claude/SKILLS.md. Future: fetch from
// /api/skills/list which would parse SKILLS.md server-side.
const SKILLS: SkillEntry[] = [
  { slug: "whatsapp-handoff", title: "WhatsApp Handoff", status: "live", blurb: "Bidirectional handoff between Claude Code (laptop) and Claude-via-WhatsApp (phone) using ~/.claude/temp-checklist/ as shared state. Two magic verbs: `save` ↔ `#save` / `load last temp session` ↔ `#load`." },
  { slug: "whatsapp", title: "WhatsApp Business Platform", status: "live", blurb: "Cloud API: phone-number registration + 2FA PIN, messages API, templates, 24h session window, webhooks (HMAC-SHA256), test recipients in dev mode, System User access tokens, conversation pricing, error codes, Telnyx-as-WA-number specifics." },
  { slug: "telnyx", title: "Telnyx", status: "live", blurb: "Voice (Call Control, TeXML, conferences), messaging (SMS/MMS, 10DLC), numbers, AI assistants, video+WebRTC, verify (2FA), wireless, fax, networking (SIP trunks), storage, analytics/billing, webhook Ed25519 signing." },
  { slug: "tgv-automations", title: "TGV Automations", status: "live", blurb: "Reusable architecture for milestone triggers, calendar events, scheduled alerts, and staff announcements in TGV Office. Three pieces: trigger script + announcement API + dashboard surface." },
  { slug: "hardening-utils-encapsulation", title: "Hardening Utils Encapsulation", status: "live", blurb: "Pattern for surfacing every RCS-side defensive mechanism as a tile + Hardening Control Modal (HCM) on TGV Office Utils. Reference impl: telephony 2026-05-02." },
  { slug: "stripe-platform", title: "Stripe Platform", status: "live", blurb: "TGV Stripe Platform topology, Connect, direct charges, application fees." },
  { slug: "opensrs", title: "OpenSRS", status: "live", blurb: "Domain registration, registrar API, SSL certificates, reseller flows." },
  { slug: "fastmail", title: "Fastmail", status: "live", blurb: "JMAP API, mailbox provisioning, custom-domain DNS, email routing." },
  { slug: "cloudflare", title: "Cloudflare", status: "live", blurb: "Full API surface: zones, DNS, SSL/TLS, cache + Rulesets, WAF + bots, Email Routing, Workers/Pages/R2/D1/Stream/Images, Tunnels + Access + Gateway, analytics + Logpush + alerts, complete IAM permission catalog." },
  { slug: "easypost", title: "EasyPost", status: "live", blurb: "Multi-carrier shipping aggregator API: addresses/parcels/shipments/rates/labels, trackers + webhooks, carrier accounts (BYO), customs, insurance, reports, fees model, Node.js SDK patterns." },
  { slug: "hostinger", title: "Hostinger", status: "live", blurb: "Domain portfolio, nameserver updates, DNS zone reads, registrar-side migration ops." },
  { slug: "human-design", title: "Human Design", status: "live", blurb: "HD types, authorities, profiles, centers, channels, gates, engine architecture." },
  { slug: "orakle", title: "Orakle", status: "live", blurb: "Multi-system divination engine: astrology, numerology, tarot, tzolkin, cross-domain synthesis." },
];

/* ── Component ──────────────────────────────────────────────────── */

type AddmProps = {
  skill: SkillEntry;
  enabled: boolean;
  open: boolean;
  onToggleEnabled: () => void;
  onToggleOpen: () => void;
  children: ReactNode;
};

function Addm({ skill, enabled, open, onToggleEnabled, onToggleOpen, children }: AddmProps) {
  return (
    <AddmWrap>
      <AddmHeader $open={open} onClick={onToggleOpen} aria-expanded={open}>
        <AddmLabel>
          <span>{skill.title}</span>
          <AddmBlurb>{skill.blurb}</AddmBlurb>
        </AddmLabel>
        <StatusBadge $status={skill.status}>{skill.status}</StatusBadge>
        <SkillSwitchTrack
          $on={enabled}
          onClick={(e) => {
            e.stopPropagation();
            onToggleEnabled();
          }}
          role="button"
          aria-pressed={enabled}
          aria-label={`${skill.title} enabled`}
        >
          <SkillSwitchThumb $on={enabled} />
        </SkillSwitchTrack>
        <AddmToggle open={open} />
      </AddmHeader>
      <AddmBody $open={open}>{open && children}</AddmBody>
    </AddmWrap>
  );
}

type Props = { open: boolean; onClose: () => void };

export default function SkillLibraryModal({ open, onClose }: Props) {
  useEscapeToClose({ open, onClose });

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SKILLS.map((s) => [s.slug, s.status === "live"]))
  );
  const [content, setContent] = useState<Record<string, string | "loading" | "error">>({});

  const ensureLoaded = useCallback(async (slug: string) => {
    if (content[slug] && content[slug] !== "error") return;
    setContent((prev) => ({ ...prev, [slug]: "loading" }));
    try {
      const res = await fetch(`/api/skills/${encodeURIComponent(slug)}/index`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = (await res.json()) as { body: string };
      setContent((prev) => ({ ...prev, [slug]: j.body }));
    } catch {
      setContent((prev) => ({ ...prev, [slug]: "error" }));
    }
  }, [content]);

  useEffect(() => {
    if (openSlug) void ensureLoaded(openSlug);
  }, [openSlug, ensureLoaded]);

  if (!open) return null;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer
        $accent="violet"
        $maxWidth="50rem"
        onClick={(e) => e.stopPropagation()}
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.violet}>📚 Skill Library</ModalTitle>
            <ModalSubtitle>
              Domain skills the agent can consult. Toggle to enable/disable; click to expand the index.
            </ModalSubtitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose}>×</CloseBtn>
        </ModalHeader>
        <ModalBody>
          {SKILLS.map((skill) => {
            const isOpen = openSlug === skill.slug;
            const body = content[skill.slug];
            return (
              <Addm
                key={skill.slug}
                skill={skill}
                enabled={enabled[skill.slug]}
                open={isOpen}
                onToggleEnabled={() =>
                  setEnabled((p) => ({ ...p, [skill.slug]: !p[skill.slug] }))
                }
                onToggleOpen={() => setOpenSlug(isOpen ? null : skill.slug)}
              >
                {body === "loading" || body === undefined ? (
                  <LoadingNote>Loading…</LoadingNote>
                ) : body === "error" ? (
                  <LoadingNote>Couldn&apos;t load — check `/srv/refusion-core/skills/{skill.slug}/INDEX.md`</LoadingNote>
                ) : (
                  <Article dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
                )}
              </Addm>
            );
          })}
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
