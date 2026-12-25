"use client";
// PanelPage — a whole-page Office tool in one framed panel: a head row (title, the page's own controls, X), a side menu
// that folds behind a button on a phone, and the scrolling content. Inside the dashboard's page modal or a pop-out the
// modal frames it, so the title, frame and X go away. Used by Code Map and Governance.
import type { ReactNode, Ref } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import { PanelNote } from "@tgv/module-component-library/components/fields/Fields.styles";
import { PillButton } from "@/app/styled";
import NeonX from "@/app/components/NeonX";
import TopNav from "@/app/components/TopNav";
import { colors, glowRgba, glowShadow, t, type GlowColor } from "@/app/theme";

const NAV_H = 80; // Office's fixed top bar; 36px each side is the drawer-tab gutter (dashboard/layout.tsx)
type Look = { $bare: boolean; $c: GlowColor };

/* The stage places the frame clear of the top bar, the drawer tabs and the terminal button. */
const Stage = styled.div<{ $bare: boolean }>`
  box-sizing: border-box; height: 100vh;
  padding: ${(p) => (p.$bare ? "0" : `${NAV_H + 12}px 0 16px 36px`)};
  margin-right: ${(p) => (p.$bare ? "-2.25rem" : "0")}; /* bare: give back the layout's drawer gutter */
  @media (max-width: 860px) { height: auto; min-height: 100vh; }
`;
const Frame = styled.section<Look>`
  height: 100%; margin: 0 auto; display: flex; flex-direction: column; overflow: hidden; background: ${t("surface")}; color: ${t("text")}; --ddm-ink: ${t("text")}; --field-note-size: 13px; --field-note-color: ${t("textMuted")};
  ${(p) => (p.$bare ? "" : `max-width: 1400px; border: 1px solid ${glowRgba(p.$c, 0.3)}; border-radius: 14px; box-shadow: ${glowShadow(p.$c, 40, 0.1)};`)}
`;
const Head = styled.header<{ $c: GlowColor }>`
  display: flex; align-items: center; gap: 14px; padding: 10px 14px; flex-shrink: 0;
  border-bottom: 1px solid ${(p) => glowRgba(p.$c, 0.2)}; background: ${(p) => glowRgba(p.$c, 0.05)};
  @media (max-width: 860px) { flex-wrap: wrap; }
`;
const Title = styled.h1<{ $c: GlowColor }>`margin: 0; font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: ${(p) => colors[p.$c]}; white-space: nowrap;`;
const CloseSlot = styled.div`margin-left: auto; display: flex; flex-shrink: 0;`;
const MenuBtn = styled(PillButton)`display: none; @media (max-width: 860px) { display: inline-flex; }`;
const Body = styled.div`flex: 1; min-height: 0; display: flex; @media (max-width: 860px) { flex-direction: column; }`;
const SideSlot = styled.div<{ $open: boolean }>`
  display: flex; min-height: 0;
  @media (max-width: 860px) { display: ${(p) => (p.$open ? "flex" : "none")}; }
`;
/* a div, not <main>: Office's global `main` rule adds its own top/left padding */
const Main = styled.div`flex: 1; min-width: 0; overflow-y: auto; padding: 16px 18px 76px; display: grid; gap: 12px; align-content: start; grid-auto-rows: max-content; scrollbar-width: thin;`;

export const PanelBar = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap; min-height: 26px;`;
export { PanelNote };
export const PanelMeta = styled.p`margin: 0 0 0 auto; font-size: 12px; opacity: 0.6;`;
export const PanelList = styled.div`display: grid; gap: 8px;`;
export const PanelFilter = styled.button`
  all: unset; cursor: pointer; padding: 3px 10px; border-radius: 999px; font-size: 12px;
  border: 1px solid ${glowRgba("cyan", 0.35)}; background: ${glowRgba("cyan", 0.08)};
  &::after { content: "×"; margin-left: 7px; opacity: 0.6; }
  &:hover, &:focus-visible { border-color: ${colors.cyan}; }
`;

export default function PanelPage({ title, accent, head, side, sideLabel, sideOpen, onSideOpen, mainRef, children }: {
  title: string;
  accent: GlowColor;
  /** The page's own controls, beside the title. */
  head: ReactNode;
  side: ReactNode;
  /** The phone button that opens the side menu. */
  sideLabel: string;
  sideOpen: boolean;
  onSideOpen: (open: boolean) => void;
  mainRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const bare = params?.get("embedded") === "1" || params?.get("popout") === "1";
  return (
    <>
      <TopNav />
      <Stage $bare={bare}>
        <Frame $bare={bare} $c={accent} aria-label={title}>
          <Head $c={accent}>
            {!bare && <Title $c={accent}>{title}</Title>}
            {head}
            <MenuBtn type="button" $color={accent} $active={sideOpen} aria-expanded={sideOpen} onClick={() => onSideOpen(!sideOpen)}>{sideLabel}</MenuBtn>
            {!bare && <CloseSlot><NeonX accent={accent} title="Close" onClick={() => router.push("/dashboard")} /></CloseSlot>}
          </Head>
          <Body>
            <SideSlot $open={sideOpen}>{side}</SideSlot>
            <Main ref={mainRef} role="main">{children}</Main>
          </Body>
        </Frame>
      </Stage>
    </>
  );
}
