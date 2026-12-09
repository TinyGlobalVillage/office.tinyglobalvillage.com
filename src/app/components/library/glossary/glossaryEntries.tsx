"use client";
/**
 * Glossary entries — Library → Glossary.
 *
 * These are EXPLAINERS, not building blocks: named concepts you're being
 * taught, illustrated with a mock demo. They used to sit in the Sandbox's
 * Components column because the project rule says a new vocabulary term gets a
 * SandboxEntry + Demo — but under the composition law (an atom is solitary, a
 * component is a group of atoms; ~/.claude/vocabulary/Atom.md) neither is
 * something you compose with, and a list of things you assemble is the wrong
 * place to explain a data model. Moved here 2026-08-02 on Gio's call.
 *
 * A new vocabulary term that describes a CONCEPT belongs here. A new term that
 * is a real atom or a real group of atoms belongs in the Sandbox.
 */
import React from "react";
import { DemoWrap, HighlightWrap, HighlightLabel, Caption, GlcStage, GlcGroup, GlcText, GlcSelected, GlcTree, CsStage, CsCanvasHint, CsSnapEdge, CsPanel, CsPanelHeader, CsFieldRow, CsDdm } from "./glossaryEntries.styles";

export type GlossaryEntry = {
  key: string;
  /** Short form as it appears in conversation ("GLC"). */
  term: string;
  name: string;
  summary: string;
  usage: string;
  /** Where the real thing lives, so the entry points instead of duplicating. */
  canonical: string;
  Demo: React.FC;
};

function Highlight({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <HighlightWrap>
      {label && <HighlightLabel>{label}</HighlightLabel>}
      {children}
    </HighlightWrap>
  );
}

// ── Demos ───────────────────────────────────────────────────────────────

function GlcDemo() {
  return (
    <DemoWrap>
      <Highlight label="GLC">
        <GlcStage>
          <GlcGroup>
            <GlcText style={{ top: 10, fontWeight: 700 }}>Heading layer</GlcText>
            <GlcText style={{ top: 28, opacity: 0.7 }}>Body layer…</GlcText>
            <GlcSelected>Button layer ⇱</GlcSelected>
          </GlcGroup>
          <GlcTree>
            <span>▾ GROUP · Card</span>
            <span style={{ marginLeft: 10 }}>TEXT · Heading</span>
            <span style={{ marginLeft: 10 }}>TEXT · Body</span>
            <span className="sel" style={{ marginLeft: 10 }}>BUTTON · CTA ⇱ ✕</span>
          </GlcTree>
        </GlcStage>
      </Highlight>
      <Caption>
        A section is a tree of typed layers inside a fixed-height frame — nudging a child never
        grows the parent.
      </Caption>
    </DemoWrap>
  );
}

function CanvasSettingsDemo() {
  const accent = "#ff4ecb";
  return (
    <DemoWrap>
      <Highlight label="Canvas Settings">
        <CsStage>
          <CsCanvasHint>canvas</CsCanvasHint>
          <CsSnapEdge $accent={accent} />
          <CsPanel $accent={accent}>
            <CsPanelHeader $accent={accent}>
              <span>Canvas Settings</span>
              <span>&#x2304;</span>
            </CsPanelHeader>
            <CsFieldRow $accent={accent}>
              <span>Fill</span>
              <CsDdm $accent={accent}>accent &#x25BE;</CsDdm>
            </CsFieldRow>
            <CsFieldRow $accent={accent}>
              <span>Border</span>
              <CsDdm $accent={accent}>solid &#x25BE;</CsDdm>
            </CsFieldRow>
          </CsPanel>
        </CsStage>
      </Highlight>
      <Caption>
        Collapsible, draggable canvas-mode settings drawer — the dock edge highlights before snap,
        and tooltips always render away from the snapped edge.
      </Caption>
    </DemoWrap>
  );
}

// ── Entries ─────────────────────────────────────────────────────────────

export const GLOSSARY: GlossaryEntry[] = [
  {
    key: "GroupedLayerComponents",
    term: "GLC",
    name: "Grouped Layer-Components",
    summary:
      "The page editor's atomic engine: a section is a tree of typed layers (text/image/shape/button/media/embed/group) with per-breakpoint absolute boxes inside a FIXED-height frame — nudging a child never grows the parent. Every layer carries the Content | Style pill with the ten style ADDMs (color/font/character/paragraph/padding/margin/rotation/axis/size/effects incl. hover diffs, single on-click action, on-enter animation).",
    usage:
      "This is the page editor's data model, not a control you place. It is the same law the Sandbox follows — small pieces group into one thing — expressed in the editor: each LayerNode is an atom, the group is the component. Meet it in the page editor: Add section → any category → Grouped Elements tab → pick an (Atomic) entry.",
    canonical: "~/.claude/vocabulary/GroupedLayerComponents.md · @tgv/module-page-editor",
    Demo: GlcDemo,
  },
  {
    key: "CanvasSettings",
    term: "CS",
    name: "Canvas Settings",
    summary:
      "The canvas-mode style/toggle panel as a collapsible, draggable, side-dockable drawer: edge highlights before snap, DDM-themed dropdowns, and dock-aware tooltips that always render toward the canvas rather than off the snapped edge.",
    usage:
      "A behaviour pattern for editor chrome, not a component you drop into a page. The same drawer behaviour governs the Canvas Toolbar, Layers and the Arrange Bar — read it before building any new dockable editor panel so they all move the same way.",
    canonical: "~/.claude/vocabulary/CanvasSettings.md",
    Demo: CanvasSettingsDemo,
  },
];
