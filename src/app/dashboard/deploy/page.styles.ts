// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import Link from "next/link";
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled Components ─────────────────────────────────────────── */

export const PageMain = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 7rem 1rem 4rem;
  max-width: 72rem;
  margin: 0 auto;
  width: 100%;
  gap: 1.5rem;
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

export const PageSubtitle = styled.p`
  font-size: 0.875rem;
  color: var(--t-textGhost);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const EditorLink = styled(Link)`
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  color: ${colors.gold};
  background: rgba(${rgb.gold}, 0.08);
  text-decoration: none;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.gold}, 0.15);
  }
`;

export const RefreshBtn = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: rgba(${rgb.pink}, 0.8);
  background: transparent;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.pink}, 0.1);
  }
`;

export const DdmWrap = styled.div`
  position: relative;
  display: inline-block;
`;

export const DdmTrigger = styled.button<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  background: linear-gradient(135deg, rgba(${rgb.violet}, 0.18), rgba(${rgb.pink}, 0.14));
  border: 1px solid rgba(${rgb.violet}, 0.45);
  color: ${colors.violet};
  box-shadow: ${(p) => (p.$open ? `0 0 18px rgba(${rgb.violet}, 0.55)` : `0 0 10px rgba(${rgb.violet}, 0.25)`)};
  transition: background 0.15s, box-shadow 0.15s, transform 0.12s;

  &:hover {
    background: linear-gradient(135deg, rgba(${rgb.violet}, 0.28), rgba(${rgb.pink}, 0.2));
    box-shadow: 0 0 18px rgba(${rgb.violet}, 0.55);
  }

  &:active {
    transform: translateY(1px);
  }

  [data-theme="light"] & {
    background: linear-gradient(135deg, rgba(${rgb.violet}, 0.12), rgba(${rgb.pink}, 0.08));
    border-color: rgba(${rgb.violet}, 0.5);
  }
`;

export const DdmLabel = styled.span`
  max-width: 14rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DdmTriangle = styled.span<{ $open: boolean }>`
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid ${colors.violet};
  filter: drop-shadow(0 0 3px rgba(${rgb.violet}, 0.7));
  transform: ${(p) => (p.$open ? "rotate(180deg)" : "rotate(0deg)")};
  transition: transform 0.15s;
`;

export const DdmMenu = styled.div`
  position: absolute;
  left: 0;
  top: calc(100% + 0.5rem);
  min-width: 16rem;
  max-width: 24rem;
  z-index: 30;
  border-radius: 0.875rem;
  overflow: hidden;
  background: linear-gradient(180deg, rgba(20, 12, 32, 0.98), rgba(10, 8, 20, 0.98));
  border: 1px solid rgba(${rgb.violet}, 0.4);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), 0 0 28px rgba(${rgb.violet}, 0.22);
  backdrop-filter: blur(8px);
  animation: ddmFadeSlide 0.15s ease-out;

  @keyframes ddmFadeSlide {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${rgb.violet}, 0.35);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
  }
`;

export const DdmHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid rgba(${rgb.violet}, 0.2);
`;

export const DdmSearchInput = styled.input`
  flex: 1;
  background: rgba(${rgb.violet}, 0.08);
  border-radius: 9999px;
  padding: 0.4rem 0.8rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  border: 1px solid rgba(${rgb.violet}, 0.25);

  &::placeholder {
    color: rgba(${rgb.violet}, 0.55);
  }
`;

export const DdmSortBtn = styled.button`
  padding: 0.4rem 0.7rem;
  border-radius: 9999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  background: rgba(${rgb.violet}, 0.1);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  cursor: pointer;

  &:hover {
    background: rgba(${rgb.violet}, 0.18);
  }
`;

export const DdmList = styled.div`
  max-height: 20rem;
  overflow-y: auto;
`;

export const DdmEmpty = styled.div`
  padding: 0.9rem 1rem;
  font-size: 0.75rem;
  color: rgba(${rgb.violet}, 0.7);
  text-align: center;
`;

export const DdmItem = styled.button<{ $dotColor: string; $active?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.85rem;
  text-align: left;
  font-size: 0.75rem;
  color: ${(p) => (p.$active ? colors.violet : "var(--t-textMuted)")};
  background: ${(p) => (p.$active ? `rgba(${rgb.violet}, 0.15)` : "transparent")};
  border: none;
  cursor: pointer;
  transition: background 0.12s, color 0.12s;

  &:hover {
    background: rgba(${rgb.violet}, 0.12);
    color: ${colors.violet};
  }

  &::before {
    content: "";
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 9999px;
    flex-shrink: 0;
    background: ${(p) => p.$dotColor};
    box-shadow: 0 0 4px ${(p) => p.$dotColor};
  }
`;

export const TileGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;

  @media (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

export const SkeletonTile = styled.div`
  height: 9rem;
  border-radius: 1rem;
  background: var(--t-inputBg);
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

export const EmptyMessage = styled.div`
  text-align: center;
  font-size: 0.75rem;
  color: var(--t-textGhost);
  padding: 3rem 0;
`;

/* ── Tile styled ───────────────────────────────────────────────── */

export const TileButton = styled.button<{ $isOnline: boolean }>`
  text-align: left;
  border-radius: 1rem;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: all 0.2s;
  cursor: pointer;
  background: linear-gradient(44deg, hsla(190, 100%, 12%, 0.45), rgba(0, 0, 0, 0.8));
  border: 1px solid ${(p) => (p.$isOnline ? `rgba(${rgb.pink}, 0.18)` : "var(--t-border)")};

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: ${(p) => (p.$isOnline ? `rgba(${rgb.pink}, 0.25)` : "var(--t-border)")};
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(${rgb.pink}, 0.2);
  }
`;

export const TileTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const TileName = styled.span<{ $isOnline: boolean }>`
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.25;
  word-break: break-all;
  color: ${(p) => (p.$isOnline ? "var(--t-text)" : "var(--t-textGhost)")};
`;

export const TileStatusDot = styled.span<{ $color: string; $isOnline: boolean }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  flex-shrink: 0;
  margin-top: 0.25rem;
  background: ${(p) => p.$color};
  box-shadow: ${(p) => (p.$isOnline ? `0 0 6px ${p.$color}` : "none")};
  ${(p) =>
    p.$isOnline &&
    `animation: pulse-green 2.5s ease-in-out infinite;
     @keyframes pulse-green {
       0%, 100% { opacity: 1; }
       50% { opacity: 0.5; }
     }`}
`;

export const TileMetaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
`;

export const TilePort = styled.span`
  font-family: monospace;
  color: ${colors.cyan};
`;

export const TileStatus = styled.span<{ $color: string }>`
  color: ${(p) => p.$color};
`;

export const TileRestarts = styled.span`
  color: rgba(${rgb.gold}, 0.6);
`;

export const TileCommitInfo = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.625;
`;

export const TileCommitTime = styled.span`
  color: var(--t-textMuted);
`;

export const TileNoCommits = styled.div`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const TileBottom = styled.div`
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const TilePreviewLabel = styled.div`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${colors.pink};
  opacity: 0;
  transition: opacity 0.2s;

  ${TileButton}:hover & {
    opacity: 1;
  }
`;

export const TileActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  opacity: 0;
  transition: opacity 0.2s;

  ${TileButton}:hover & {
    opacity: 1;
  }
`;

export const TileActionLink = styled(Link)<{ $bg: string; $border: string; $color: string }>`
  font-size: 10px;
  font-weight: 700;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  text-decoration: none;
  background: ${(p) => p.$bg};
  border: 1px solid ${(p) => p.$border};
  color: ${(p) => p.$color};
`;

export const TileActionButton = styled.button<{ $bg: string; $border: string; $color: string }>`
  font-size: 10px;
  font-weight: 700;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  background: ${(p) => p.$bg};
  border: 1px solid ${(p) => p.$border};
  color: ${(p) => p.$color};

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;
