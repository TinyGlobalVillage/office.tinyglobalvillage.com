"use client";

/**
 * UtilsLibraryModal — the developer / niche-tooling catalog that lives as a
 * card inside the top-level Library modal (LibraryModal.tsx).
 *
 * Per global protocol (feedback_office_surface_for_rcs_utils.md):
 * the DEFAULT home for new RCS / TGV Office utilities is here. Top-level
 * `/dashboard/utils` tiles are reserved for high-frequency operator actions,
 * hardening HCMs, or anything the user explicitly wants on the main surface.
 *
 * Today: one entry — 🌲 Feature Worktrees. Future migrations land alongside.
 */

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useEffect, useState, type ReactNode } from "react";
import { colors } from "../theme";
import { useModalLifecycle } from "../lib/drawerKnobs";
import { ModalBackdrop, ModalHeader, ModalHeaderLeft, ModalSubtitle, ModalBody, DrawerTitle } from "../styled";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import FeatureWorktreesControlModal from "./dev-tooling/feature-worktrees/FeatureWorktreesControlModal";
import { FsContainer, CtrlBtn, HeaderRight, SectionWrap, SectionLabel, Grid, Card, CardHeader, CardTitle, Emoji, StatusBadge, CardBody } from "./UtilsLibraryModal.styles";

export type UtilStatus = "live" | "in progress" | "planned";

type UtilEntry = {
  key: string;
  emoji: string;
  title: string;
  blurb: string;
  status: UtilStatus;
};

type SectionSpec = {
  id: string;
  title: string;
  entries: UtilEntry[];
};

const SECTIONS: SectionSpec[] = [
  {
    id: "dev-tooling",
    title: "Developer Tooling",
    entries: [
      {
        key: "feature-worktrees",
        emoji: "🌲",
        title: "Feature Worktrees",
        blurb:
          "Git-worktree feature isolation for Claude Code sessions. Active worktrees across both Linux users (admin + marmar), per-row Finalize (squash / merge / discard / keep), prune controls, and daily auto-prune log.",
        status: "live",
      },
    ],
  },
];

/* ── Component ────────────────────────────────────────────────── */

type Open =
  | { kind: "none" }
  | { kind: "feature-worktrees" };

export default function UtilsLibraryModal({
  onClose,
}: {
  onClose: () => void;
}) {
  useModalLifecycle();
  const [fullscreen, setFullscreen] = useState(false);
  const [child, setChild] = useState<Open>({ kind: "none" });

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (child.kind !== "none") setChild({ kind: "none" });
      else onClose();
    },
  });

  // Drop the backdrop below the nested modal's z-index so the child renders on top.
  const nestedOpen = child.kind !== "none";
  const backdropStyle = nestedOpen ? { zIndex: 50 } : undefined;

  function openFor(entry: UtilEntry): (() => void) | null {
    if (entry.key === "feature-worktrees" && entry.status === "live") {
      return () => setChild({ kind: "feature-worktrees" });
    }
    return null;
  }

  return (
    <>
      <ModalBackdrop onClick={onClose} style={backdropStyle}>
        <FsContainer
          $fs={fullscreen}
          $accent="violet"
          $maxWidth="48rem"
          onClick={(e) => e.stopPropagation()}
        >
          <ModalHeader>
            <ModalHeaderLeft>
              <Emoji style={{ fontSize: "1.5rem" }}>🛠️</Emoji>
              <div>
                <DrawerTitle $accent="violet">Utils Library</DrawerTitle>
                <ModalSubtitle>
                  Developer & niche tooling — the default home for new RCS / Office utilities
                </ModalSubtitle>
              </div>
            </ModalHeaderLeft>
            <HeaderRight>
              <Tooltip
                accent={colors.violet}
                label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                <CtrlBtn
                  $active={fullscreen}
                  onClick={() => setFullscreen((v) => !v)}
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {fullscreen ? "⊡" : "⊞"}
                </CtrlBtn>
              </Tooltip>
              <Tooltip accent={colors.violet} label="Close (Esc)">
                <NeonX accent="violet" onClick={onClose} />
              </Tooltip>
            </HeaderRight>
          </ModalHeader>
          <ModalBody>
            {SECTIONS.map((sec) => (
              <SectionWrap key={sec.id}>
                <SectionLabel>{sec.title}</SectionLabel>
                <Grid>
                  {sec.entries.map((e) => {
                    const onOpen = openFor(e);
                    const clickable = onOpen !== null;
                    const node: ReactNode = (
                      <>
                        <CardHeader>
                          <CardTitle>
                            <Emoji>{e.emoji}</Emoji>
                            {e.title}
                          </CardTitle>
                          <StatusBadge $status={e.status}>{e.status}</StatusBadge>
                        </CardHeader>
                        <CardBody>{e.blurb}</CardBody>
                      </>
                    );
                    return (
                      <Card
                        key={e.key}
                        $clickable={clickable}
                        type="button"
                        disabled={!clickable}
                        onClick={onOpen ?? undefined}
                      >
                        {node}
                      </Card>
                    );
                  })}
                </Grid>
              </SectionWrap>
            ))}
          </ModalBody>
        </FsContainer>
      </ModalBackdrop>

      {child.kind === "feature-worktrees" && (
        <FeatureWorktreesControlModal onClose={() => setChild({ kind: "none" })} />
      )}
    </>
  );
}
