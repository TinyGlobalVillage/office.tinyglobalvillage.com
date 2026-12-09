// TemplateGalleryPanel's styles — moved out of TemplateGalleryPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled ─────────────────────────────────────────────────────── */

export const BarRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
`;
export const NewBtn = styled.button`
  flex: 0 0 auto;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  color: ${colors.violet};
  background: rgba(${rgb.violet}, 0.12);
  border: 1px solid rgba(${rgb.violet}, 0.5);
  &:hover { background: rgba(${rgb.violet}, 0.2); }
`;

/* Sidebar + grid. Under ~760px the sidebar folds into a wrapping chip row
   above the grid, so a phone still picks a category in one tap. */
export const Body = styled.div`
  display: grid;
  grid-template-columns: 12.5rem minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
export const CatNav = styled.nav`
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 75vh;
  overflow-y: auto;
  padding: 0.35rem;
  border: 1px solid rgba(${rgb.violet}, 0.25);
  border-radius: 0.625rem;
  background: rgba(${rgb.violet}, 0.03);
  @media (max-width: 760px) {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
    max-height: none;
    gap: 4px;
  }
`;
export const CatItem = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 6px 10px;
  border-radius: 0.45rem;
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.violet}, 0.6)` : "transparent")};
  background: ${(p) => (p.$active ? `rgba(${rgb.violet}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.violet : "var(--t-text)")};
  font-size: 0.8rem;
  font-weight: ${(p) => (p.$active ? 700 : 500)};
  text-align: left;
  cursor: pointer;
  &:hover { background: rgba(${rgb.violet}, 0.1); }
  @media (max-width: 760px) {
    border-radius: 999px;
    border-color: rgba(${rgb.violet}, ${(p) => (p.$active ? 0.6 : 0.25)});
  }
`;
export const CatCount = styled.span`
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
  color: var(--t-textFaint);
`;
export const Main = styled.div`
  min-width: 0;
`;

export const Root = styled.div`
  position: relative;
`;

/* The select-all bar over the grid. --checkbox-rgb ties every tick on the
   panel (bar + tiles) to the gallery's violet. */
export const SelectBar = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  min-height: 1.9rem;
  --checkbox-rgb: ${rgb.violet};
  --checkbox-label: var(--t-text);
`;
export const SelCount = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${colors.violet};
  font-variant-numeric: tabular-nums;
`;
export const BarBtn = styled.button<{ $tone?: "cyan" | "pink" }>`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  background: transparent;
  color: ${({ $tone }) =>
    $tone === "cyan" ? colors.cyan : $tone === "pink" ? colors.pink : "var(--t-text)"};
  border: 1px solid
    ${({ $tone }) =>
      $tone === "cyan"
        ? `rgba(${rgb.cyan}, 0.5)`
        : $tone === "pink"
          ? `rgba(${rgb.pink}, 0.5)`
          : "var(--t-border)"};
  &:hover:not(:disabled) { background: rgba(${rgb.violet}, 0.12); }
  &:disabled { opacity: 0.4; cursor: default; }
`;
export const SelHint = styled.span`
  margin-left: auto;
  font-size: 0.68rem;
  color: var(--t-textFaint);
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 0.75rem;
`;

export const TileWrap = styled.div<{ $selected: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.85rem;
  --checkbox-rgb: ${rgb.violet};
  background: rgba(${rgb.violet}, ${({ $selected }) => ($selected ? 0.12 : 0.04)});
  border: 1px solid rgba(${rgb.violet}, ${({ $selected }) => ($selected ? 0.8 : 0.3)});
  border-radius: 0.625rem;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.violet}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.violet}, 0.15);
  }
`;

export const TileTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  /* Leave room for the checkbox + 3-dot button pinned to the corner. */
  padding-right: 3.5rem;
`;

export const TileTitle = styled.div`
  flex: 1;
  font-size: 0.9rem;
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const StatusChip = styled.span<{ $live: boolean }>`
  flex: none;
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  padding: 0.1rem 0.35rem;
  border-radius: 0.25rem;
  color: ${({ $live }) => ($live ? colors.cyan : "var(--t-textFaint)")};
  background: ${({ $live }) =>
    $live ? `rgba(${rgb.cyan}, 0.12)` : "var(--t-inputBg)"};
  border: 1px solid
    ${({ $live }) => ($live ? `rgba(${rgb.cyan}, 0.45)` : "var(--t-border)")};
`;

/* 0105 — inline review controls on submitted tiles. */
export const ReviewRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.35rem;
`;

export const ReviewTokens = styled.input`
  width: 4.2rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.35rem;
  color: inherit;
  font-size: 0.7rem;
  padding: 0.25rem 0.4rem;
`;

export const ReviewBtn = styled.button<{ $danger?: boolean }>`
  flex: 1;
  background: transparent;
  border: 1px solid
    ${({ $danger }) => ($danger ? "rgba(255,120,120,.5)" : `rgba(${rgb.cyan}, 0.45)`)};
  color: ${({ $danger }) => ($danger ? "rgb(255,160,160)" : colors.cyan)};
  border-radius: 0.35rem;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.25rem 0.4rem;
  cursor: pointer;
  &:hover { background: rgba(255, 255, 255, 0.05); }
  &:disabled { opacity: 0.5; cursor: default; }
`;

export const Thumb = styled.a<{ $busy: boolean }>`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  padding: 0;
  cursor: pointer;
  border-radius: 0.4rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  opacity: ${({ $busy }) => ($busy ? 0.45 : 1)};
  transition: opacity 0.15s, border-color 0.15s;

  /* the live preview fills the tile edge to edge */
  [data-live-template-thumb] {
    border: 0;
    border-radius: 0;
    margin: 0;
  }

  &:hover {
    border-color: rgba(${rgb.violet}, 0.6);
  }
`;

export const TileMeta = styled.div`
  font-size: 0.65rem;
  color: var(--t-textFaint);
  letter-spacing: 0.03em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TileDesc = styled.div`
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--t-textFaint);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

/* The tile's select box, in the top-right corner; the 3-dot sits to its left. */
export const TileCheck = styled.div`
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  z-index: 2;
  height: 1.5rem;
  display: flex;
  align-items: center;
  --checkbox-size: 16px;
`;

export const MenuBtn = styled.button`
  position: absolute;
  top: 0.6rem;
  right: 2.1rem;
  z-index: 2;
  width: 1.5rem;
  height: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  cursor: pointer;
  background: rgba(${rgb.violet}, 0.1);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.violet}, 0.2);
    border-color: rgba(${rgb.violet}, 0.7);
    box-shadow: 0 0 8px rgba(${rgb.violet}, 0.25);
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const Menu = styled.div`
  position: absolute;
  top: 2.25rem;
  right: 2.1rem;
  z-index: 5;
  min-width: 9.5rem;
  padding: 0.3rem;
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  background: var(--t-surface, #12121a);
  border: 1px solid rgba(${rgb.violet}, 0.4);
  border-radius: 0.5rem;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
`;

export const MenuLabel = styled.div`
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  padding: 0.3rem 0.45rem 0.15rem;
`;

export const MenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  text-align: left;
  padding: 0.4rem 0.45rem;
  border: none;
  border-radius: 0.35rem;
  cursor: pointer;
  background: transparent;
  font-size: 0.78rem;
  color: ${({ $danger }) => ($danger ? colors.pink : "var(--t-text)")};

  &:hover:not(:disabled) {
    background: ${({ $danger }) =>
      $danger ? `rgba(${rgb.pink}, 0.14)` : `rgba(${rgb.violet}, 0.14)`};
  }
  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

/** Same skin as MenuItem, but a real link — see the editHref comment. */
export const MenuItemLink = styled(MenuItem).attrs({ as: "a" })`
  text-decoration: none;
`;

export const Tick = styled.span`
  margin-left: auto;
  color: ${colors.cyan};
  font-size: 0.7rem;
`;

export const MenuCount = styled.span`
  margin-left: auto;
  font-size: 0.68rem;
  color: var(--t-textFaint);
  font-variant-numeric: tabular-nums;
`;

/* The 3-dot menu's own skin, placed at the pointer instead of the corner
   (left/top are set inline by CtxMenu). */
export const CtxMenuBox = styled(Menu)`
  right: auto;
  z-index: 20;
  min-width: 11rem;
`;

export const MenuSep = styled.div`
  height: 1px;
  margin: 0.2rem 0.1rem;
  background: var(--t-border);
`;

export const PagerRow = styled.div`
  margin-top: 1rem;
  --tpg-accent: ${colors.violet};
  --tpg-accent-rgb: ${rgb.violet};
`;

export const Note = styled.div`
  padding: 2rem 1rem;
  text-align: center;
  font-size: 0.82rem;
  color: var(--t-textFaint);
  border: 1px dashed var(--t-border);
  border-radius: 0.5rem;
`;

export const ErrorBox = styled.div`
  margin-bottom: 0.85rem;
  padding: 0.6rem 0.8rem;
  font-size: 0.78rem;
  color: ${colors.pink};
  background: rgba(${rgb.pink}, 0.08);
  border: 1px solid rgba(${rgb.pink}, 0.45);
  border-radius: 0.45rem;
`;

/* ── Proposed lane (component-library canon, P3) ─────────────────── */
export const ProposalList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
export const ProposalRow = styled.button`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 10px;
  cursor: pointer;
  color: inherit;
  background: rgba(255, 184, 107, 0.05);
  border: 1px solid rgba(255, 184, 107, 0.32);
  transition: background 0.15s ease, border-color 0.15s ease;
  &:hover {
    background: rgba(255, 184, 107, 0.1);
    border-color: rgba(255, 184, 107, 0.6);
  }
`;
export const ProposalMain = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;
export const ProposalTitle = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: var(--t-text);
`;
export const ProposalMeta = styled.div`
  margin-top: 2px;
  font-size: 11px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--t-textFaint);
`;
export const ProposalDesc = styled.div`
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--t-textFaint);
`;
export const ProposalNote = styled.div`
  margin-top: 8px;
  padding-left: 8px;
  font-size: 12px;
  line-height: 1.5;
  color: #ffb86b;
  border-left: 2px solid #ffb86b;
`;
export const ProposalChip = styled.span`
  flex: 0 0 auto;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  color: #ffb86b;
  background: rgba(255, 184, 107, 0.12);
  border: 1px solid rgba(255, 184, 107, 0.5);
`;
export const ProposalShell = styled.div`
  display: flex;
  flex-direction: column;
  width: min(980px, 94vw);
  max-height: 88vh;
  border-radius: 14px;
  overflow: hidden;
  background: var(--t-surface, #12121a);
  border: 1px solid var(--t-border);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.6);
`;
export const ProposalHead = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--t-border);
`;
export const ProposalHeadTitle = styled.div`
  font-size: 15px;
  font-weight: 700;
  color: var(--t-text);
`;
export const ProposalHeadId = styled.div`
  margin-top: 2px;
  font-size: 11px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--t-textFaint);
`;
export const CloseBtn = styled.button`
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  color: var(--t-textFaint);
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  &:hover { color: var(--t-text); }
`;
export const ProposalBody = styled.div`
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  padding: 14px 16px;
  overflow: hidden;
`;

export const FormShell = styled.div`
  display: flex;
  flex-direction: column;
  width: min(520px, 94vw);
  max-height: 88vh;
  border-radius: 14px;
  overflow: hidden;
  background: var(--t-surface, #12121a);
  border: 1px solid var(--t-border);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.6);
`;
export const FormBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px 16px;
  overflow-y: auto;
`;
export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
export const FieldLabel = styled.label`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--t-textFaint);
`;
export const FieldHint = styled.div`
  font-size: 11px;
  line-height: 1.5;
  color: var(--t-textFaint);
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--t-text);
  }
`;
export const TextInput = styled.input`
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--t-text);
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  &:focus-visible { outline: 1px solid rgba(${rgb.violet}, 0.7); outline-offset: 1px; }
`;
export const TextArea = styled.textarea`
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.5;
  resize: vertical;
  color: var(--t-text);
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  &:focus-visible { outline: 1px solid rgba(${rgb.violet}, 0.7); outline-offset: 1px; }
`;
export const LinkRow = styled.div`
  display: flex;
  align-items: stretch;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  &:focus-within { outline: 1px solid rgba(${rgb.violet}, 0.7); outline-offset: 1px; }
`;
export const LinkPrefix = styled.span`
  display: flex;
  align-items: center;
  padding: 0 2px 0 10px;
  font-size: 13px;
  color: var(--t-textFaint);
  white-space: nowrap;
  user-select: none;
`;
export const LinkInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 7px 10px 7px 0;
  font-size: 13px;
  color: var(--t-text);
  background: transparent;
  border: 0;
  outline: none;
`;
export const FormRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
`;
export const PrimaryBtn = styled.button`
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  color: ${colors.violet};
  background: rgba(${rgb.violet}, 0.14);
  border: 1px solid rgba(${rgb.violet}, 0.55);
  &:hover:not(:disabled) { background: rgba(${rgb.violet}, 0.22); }
  &:disabled { opacity: 0.45; cursor: default; }
`;
export const PrimaryLink = styled(PrimaryBtn).attrs({ as: "a" })`
  text-decoration: none;
`;
export const GhostBtn = styled.button`
  padding: 7px 12px;
  border-radius: 999px;
  font-size: 12px;
  cursor: pointer;
  color: var(--t-textFaint);
  background: transparent;
  border: 1px solid var(--t-border);
  &:hover:not(:disabled) { color: var(--t-text); }
  &:disabled { opacity: 0.45; cursor: default; }
`;
