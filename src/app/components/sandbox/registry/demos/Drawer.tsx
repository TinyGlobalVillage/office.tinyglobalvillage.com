"use client";

import { DrawerBodyHint, DrawerShell, DrawerTabPill, MenuBtn, MenuBtnRow, MenuSep, NeonPill } from "./Drawer.styles";
import { Highlight } from "./shared";
import { DrawerCaption, DrawerWrap } from "./shared.styles";

// Drawer identity SVGs (never emoji).
function BellSvg() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8 A6 6 0 0 1 18 8 V13 L20 16 H4 L6 13 Z" />
      <path d="M10 20 A2 2 0 0 0 14 20" />
    </svg>
  );
}

function SpeechSvg() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5 H20 A1 1 0 0 1 21 6 V15 A1 1 0 0 1 20 16 H13 L9 20 V16 H4 A1 1 0 0 1 3 15 V6 A1 1 0 0 1 4 5 Z" />
    </svg>
  );
}

function EnvelopeSvg() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="1" />
      <path d="M3 7 L12 14 L21 7" />
    </svg>
  );
}

function CameraSvg() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="14" height="10" rx="1" />
      <path d="M16 10 L22 6 V18 L16 14 Z" />
    </svg>
  );
}

export function DrawerDemo() {
  const accent = "#ff4ecb";
  return (
    <DrawerWrap>
      <Highlight label="Drawer">
        <DrawerShell $accent={accent}>
          <DrawerTabPill $accent={accent}><CameraSvg /></DrawerTabPill>
          <DrawerBodyHint>Slide-in panel body</DrawerBodyHint>
          <MenuBtnRow>
            <MenuBtn $accent={accent}>−</MenuBtn>
            <MenuBtn $accent={accent}>+</MenuBtn>
            <MenuSep $accent={accent} />
            <MenuBtn $accent={accent}>⧉</MenuBtn>
            <MenuBtn $accent={accent}>✕</MenuBtn>
          </MenuBtnRow>
        </DrawerShell>
      </Highlight>
      <DrawerCaption>Edge-anchored panel: tab pill, header controls, resizable width.</DrawerCaption>
    </DrawerWrap>
  );
}

export function DrawerIconDemo() {
  const icons: { label: string; accent: string; Icon: React.FC }[] = [
    { label: "Alerts", accent: "#f7b700", Icon: BellSvg },
    { label: "Chats", accent: "#4ade80", Icon: SpeechSvg },
    { label: "Inbox", accent: "#00bfff", Icon: EnvelopeSvg },
    { label: "Sessions", accent: "#ff4ecb", Icon: CameraSvg },
  ];
  return (
    <DrawerWrap>
      <MenuBtnRow>
        {icons.map(({ label, accent, Icon }) => (
          <Highlight key={label} label={label}>
            <MenuBtn $accent={accent} aria-label={label}><Icon /></MenuBtn>
          </Highlight>
        ))}
      </MenuBtnRow>
      <DrawerCaption>Each drawer gets an outline SVG identity glyph in its accent.</DrawerCaption>
    </DrawerWrap>
  );
}

export function DrawerKnobDemo() {
  const accent = "#00bfff";
  return (
    <DrawerWrap>
      <Highlight label="DrawerKnob">
        <DrawerShell $accent={accent}>
          <DrawerTabPill $accent={accent}><EnvelopeSvg /></DrawerTabPill>
          <DrawerBodyHint>Drawer panel body</DrawerBodyHint>
        </DrawerShell>
      </Highlight>
      <DrawerCaption>28px edge pill: stacks identity SVG + vertical label, whole pill is the hit target, drag Y to reposition (persisted).</DrawerCaption>
    </DrawerWrap>
  );
}

// ── Canvas Settings demo ──────────────────────────────────────────────────

export function DrawerMenuButtonDemo() {
  const accent = "#ff4ecb";
  return (
    <DrawerWrap>
      <Highlight label="DrawerMenuButton">
        <MenuBtnRow>
          <MenuBtn $accent={accent}>−</MenuBtn>
          <MenuBtn $accent={accent}>+</MenuBtn>
          <MenuSep $accent={accent} />
          <MenuBtn $accent={accent}>⧉</MenuBtn>
          <MenuBtn $accent={accent}>⊞</MenuBtn>
          <MenuBtn $accent={accent}>✕</MenuBtn>
        </MenuBtnRow>
      </Highlight>
      <DrawerCaption>2.125rem squares, bold glyph, one accent per drawer, glow on hover.</DrawerCaption>
    </DrawerWrap>
  );
}

export function NeonButtonDemo() {
  return (
    <DrawerWrap>
      <MenuBtnRow>
        <Highlight label="cyan"><NeonPill $accent="#00e4fd" type="button">Save</NeonPill></Highlight>
        <Highlight label="pink"><NeonPill $accent="#ff4ecb" type="button">Deploy</NeonPill></Highlight>
        <Highlight label="gold"><NeonPill $accent="#f7b700" type="button">Review</NeonPill></Highlight>
      </MenuBtnRow>
      <MenuBtnRow>
        <Highlight label="compact"><NeonPill $accent="#4ade80" $compact type="button">On</NeonPill></Highlight>
        <Highlight label="compact"><NeonPill $accent="#c4b5fd" $compact type="button">Off</NeonPill></Highlight>
      </MenuBtnRow>
      <DrawerCaption>Accent-pill CTA: thin border, low-alpha bg, full-strength text, hover glow.</DrawerCaption>
    </DrawerWrap>
  );
}

function ConcreteDrawerDemo({ accent, Icon, roster }: {
  accent: string;
  Icon: React.FC;
  roster: { glyph: React.ReactNode; accent?: string; label: string }[];
}) {
  return (
    <DrawerWrap>
      <Highlight label="Drawer">
        <DrawerShell $accent={accent}>
          <DrawerTabPill $accent={accent}><Icon /></DrawerTabPill>
          <DrawerBodyHint>Panel body</DrawerBodyHint>
          <MenuBtnRow>
            {roster.map((b, i) =>
              b.glyph === "sep" ? (
                <MenuSep key={`s${i}`} $accent={accent} />
              ) : (
                <MenuBtn key={i} $accent={b.accent ?? accent} aria-label={b.label}>{b.glyph}</MenuBtn>
              )
            )}
          </MenuBtnRow>
        </DrawerShell>
      </Highlight>
    </DrawerWrap>
  );
}

export function FrontDeskDrawerDemo() {
  return (
    <ConcreteDrawerDemo
      accent="#f7b700"
      Icon={BellSvg}
      roster={[
        { glyph: "−", label: "Zoom out" },
        { glyph: "+", label: "Zoom in" },
        { glyph: "sep", label: "" },
        { glyph: "⧉", label: "Popout" },
        { glyph: "⊞", label: "Fullscreen" },
        { glyph: "✕", label: "Close" },
      ]}
    />
  );
}

export function ChatsDrawerDemo() {
  return (
    <ConcreteDrawerDemo
      accent="#4ade80"
      Icon={SpeechSvg}
      roster={[
        { glyph: "⎘", label: "Members" },
        { glyph: "⌫", label: "Clear" },
        { glyph: "⚙", label: "Settings" },
        { glyph: "sep", label: "" },
        { glyph: "⧉", label: "Popout" },
        { glyph: "✕", label: "Close" },
      ]}
    />
  );
}

export function InboxDrawerDemo() {
  return (
    <ConcreteDrawerDemo
      accent="#00bfff"
      Icon={EnvelopeSvg}
      roster={[
        { glyph: "−", label: "Zoom out" },
        { glyph: "+", label: "Zoom in" },
        { glyph: "sep", label: "" },
        { glyph: "⧉", label: "Popout" },
        { glyph: "⊞", label: "Fullscreen" },
        { glyph: "✕", label: "Close" },
      ]}
    />
  );
}

export function SessionsDrawerDemo() {
  return (
    <ConcreteDrawerDemo
      accent="#ff4ecb"
      Icon={CameraSvg}
      roster={[
        { glyph: "⎋", accent: "#ef4444", label: "Leave (destructive)" },
        { glyph: "sep", label: "" },
        { glyph: "⧉", label: "Popout" },
        { glyph: "✕", label: "Close" },
      ]}
    />
  );
}
