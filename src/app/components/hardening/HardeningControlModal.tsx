"use client";

// HardeningControlModal — reusable shell for every "system hardening surface"
// modal on Office Utils.
//
// Codified pattern (~/.claude/CLAUDE.md §"Hardening UTILS Surfaces"):
//   Every defensive mechanism we install on RCS gets a tile on Utils that
//   opens an HCM. The HCM renders an audit-log timeline at the top (when the
//   surface has one) and the hardening-specific sections supplied by the
//   consumer.
//
//   The RCS-wide system-tool views (fail2ban + UFW) are OPTIONAL and, as of
//   2026-06-14 (Gio), live ONLY on their own dedicated "Firewall & Intrusion"
//   tile — they are no longer force-rendered on every modal (that was visual
//   noise on surfaces unrelated to the firewall). A consumer that wants them
//   passes `globalSystemViews`; almost none do.
//
// Layout (both bracketed rows render only when the prop is provided):
//   ┌─────────────────────────────────────────────────────┐
//   │ Title + Subtitle                                  × │
//   ├─────────────────────────────────────────────────────┤
//   │ [Combined audit-log timeline]                       │  (if auditLogView)
//   │ [Hardening-specific sections — passed in via props] │  (always)
//   │ [Fail2ban + UFW — RCS-wide]                         │  (if globalSystemViews)
//   └─────────────────────────────────────────────────────┘

import { createContext, useContext, type ReactNode } from "react";

/**
 * Embedded mode (the Cockpit, 2026-11-22): a surface rendered INSIDE another modal drops its own
 * backdrop, frame, title bar and Escape handler and renders just its sections. Any HCM gets this
 * for free — the Cockpit wraps it in <HCMEmbed> instead of the surface being rewritten.
 */
const HCMEmbedContext = createContext(false);
export function HCMEmbed({ children }: { children: ReactNode }) {
  return <HCMEmbedContext.Provider value={true}>{children}</HCMEmbedContext.Provider>;
}
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";

export type HCMSection = {
  id: string;
  title: string;
  qmbm?: string;          // optional explainer body for a Question-Mark Bubble
  body: ReactNode;
};

export type HardeningControlModalProps = {
  title: string;
  subtitle?: string;
  /** Optional QMBM next to the modal title — explains the whole surface, not a section.
      Section-level qmbms still live on each HCMSection. */
  qmbm?: string;
  /** Hardening-specific sections — the modal's main content. */
  sections: HCMSection[];
  /** OPTIONAL RCS-wide system views (fail2ban + UFW). Historically force-rendered on EVERY
      hardening modal; as of 2026-06-14 they live ONLY on the dedicated "Firewall & Intrusion"
      tile (FirewallControlModal), so almost every consumer omits this. Rendered only when set. */
  globalSystemViews?: ReactNode;
  /** OPTIONAL combined audit-log timeline (from the consumer's audit-log endpoint). Rendered only
      when provided — a surface with no audit feed (e.g. the firewall tile) omits it. */
  auditLogView?: ReactNode;
  onClose: () => void;
};

import { useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import { Sub, Stack, SectionWrap, SectionHeader, SectionTitle, QmbmBubble, QmbmCard } from "./HardeningControlModal.styles";

function Section({ section }: { section: HCMSection }) {
  const [open, setOpen] = useState(false);
  return (
    <SectionWrap>
      <SectionHeader>
        <SectionTitle>{section.title}</SectionTitle>
        {section.qmbm && (
          <Tooltip label="Explain this">
            <QmbmBubble
              type="button"
              onClick={() => setOpen(o => !o)}
              aria-label={`Explain ${section.title}`}
            >
              ?
            </QmbmBubble>
          </Tooltip>
        )}
      </SectionHeader>
      {open && section.qmbm && <QmbmCard>{section.qmbm}</QmbmCard>}
      <div>{section.body}</div>
    </SectionWrap>
  );
}

export default function HardeningControlModal(props: HardeningControlModalProps) {
  const embedded = useContext(HCMEmbedContext);
  useEscapeToClose({ open: !embedded, onClose: props.onClose });

  const [qmbmOpen, setQmbmOpen] = useState(false);
  if (embedded) {
    return (
      <Stack>
        {props.qmbm && <Sub>{props.qmbm}</Sub>}
        {props.sections.map(s => (
          <Section key={s.id} section={s} />
        ))}
        {props.auditLogView && (
          <SectionWrap>
            <SectionHeader>
              <SectionTitle>Activity Timeline</SectionTitle>
            </SectionHeader>
            <div>{props.auditLogView}</div>
          </SectionWrap>
        )}
        {props.globalSystemViews && <SectionWrap>{props.globalSystemViews}</SectionWrap>}
      </Stack>
    );
  }
  return (
    <ModalBackdrop onClick={props.onClose}>
      <ModalContainer
        $accent="gold"
        $maxWidth="56rem"
        onClick={e => e.stopPropagation()}
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <ModalTitle>{props.title}</ModalTitle>
                {props.qmbm && (
                  <Tooltip label="Explain this">
                    <QmbmBubble
                      type="button"
                      onClick={() => setQmbmOpen(o => !o)}
                      aria-label={`Explain ${props.title}`}
                    >
                      ?
                    </QmbmBubble>
                  </Tooltip>
                )}
              </div>
              {props.subtitle && <Sub>{props.subtitle}</Sub>}
              {qmbmOpen && props.qmbm && <QmbmCard>{props.qmbm}</QmbmCard>}
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={props.onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            {props.auditLogView && (
              <SectionWrap>
                <SectionHeader>
                  <SectionTitle>Activity Timeline</SectionTitle>
                </SectionHeader>
                <div>{props.auditLogView}</div>
              </SectionWrap>
            )}

            {props.sections.map(s => (
              <Section key={s.id} section={s} />
            ))}

            {props.globalSystemViews && (
              <SectionWrap>
                <SectionHeader>
                  <SectionTitle>RCS-wide system tools</SectionTitle>
                  <Sub>fail2ban + UFW posture for the whole box, not just this hardening surface</Sub>
                </SectionHeader>
                <div>{props.globalSystemViews}</div>
              </SectionWrap>
            )}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
