// AnnouncementsPanel's styles — moved out of AnnouncementsPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../theme";

export const UpdRows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const UpdRow = styled.li`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--t-text);
`;

export const ClassTag = styled.span<{ $tone: keyof typeof rgb }>`
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgb(${(p) => rgb[p.$tone]});
  border: 1px solid rgba(${(p) => rgb[p.$tone]}, 0.45);
  background: rgba(${(p) => rgb[p.$tone]}, 0.08);
`;

export const UpdText = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const UpdHead = styled.span`
  font-family: var(--font-geist-mono), monospace;
  overflow-wrap: anywhere;
  b { font-weight: 700; }
  a { color: ${colors.cyan}; margin-left: 6px; }
`;

export const UpdWhy = styled.span`
  color: var(--t-textMuted);
  overflow-wrap: anywhere;
`;

/* ── Animations ────────────────────────────────────────────── */

export const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.5; }
`;

/* ── Styled ────────────────────────────────────────────────── */

export const Card = styled.div`
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.gold}, 0.25);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 0 24px rgba(${rgb.gold}, 0.08),
              0 0 60px rgba(${rgb.gold}, 0.04);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${rgb.gold}, 0.35);
    box-shadow: 0 0 16px rgba(${rgb.gold}, 0.06);
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

export const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const Emoji = styled.span`
  font-size: 16px;
`;

export const Title = styled.h3`
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.gold};
`;

export const CountLabel = styled.span`
  font-size: 12px;
  color: var(--t-textGhost);
`;

export const SkeletonBar = styled.div`
  height: 40px;
  border-radius: 8px;
  background: rgba(${rgb.gold}, 0.04);
  animation: ${pulse} 2s ease-in-out infinite;

  [data-theme="light"] & {
    background: rgba(${rgb.gold}, 0.08);
  }
`;

export const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const AnnouncementCard = styled.div`
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: rgba(${rgb.gold}, 0.05);
  border: 1px solid rgba(${rgb.gold}, 0.2);

  [data-theme="light"] & {
    background: rgba(${rgb.gold}, 0.06);
    border-color: rgba(${rgb.gold}, 0.25);
  }
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

export const InfoCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const AnnTitle = styled.p`
  font-size: 14px;
  font-weight: 600;
  color: var(--t-text);
  line-height: 1.4;
`;

export const AnnDate = styled.p`
  font-size: 10px;
  color: var(--t-textGhost);
  font-family: monospace;
`;

export const DismissBtn = styled.button`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 6px 12px;
  border-radius: 8px;
  flex-shrink: 0;
  transition: all 0.15s;
  background: rgba(${rgb.gold}, 0.12);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  color: ${colors.gold};
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
  }

  &:hover:not(:disabled) {
    filter: brightness(1.25);
  }
`;

export const ProjectName = styled.p`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--t-textMuted);
  margin-bottom: 6px;
`;

export const ProjectGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const PillWrap = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

export const Pill = styled.span<{ $isMajor: boolean }>`
  font-size: 10px;
  font-family: monospace;
  padding: 2px 8px;
  border-radius: 6px;
  background: ${({ $isMajor }) =>
    $isMajor ? `rgba(${rgb.pink}, 0.1)` : `rgba(${rgb.cyan}, 0.08)`};
  border: 1px solid
    ${({ $isMajor }) =>
      $isMajor ? `rgba(${rgb.pink}, 0.3)` : `rgba(${rgb.cyan}, 0.2)`};
  color: ${({ $isMajor }) => ($isMajor ? colors.pink : colors.cyan)};
`;

export const Arrow = styled.span`
  color: var(--t-textGhost);
`;

export const MajorTag = styled.span`
  margin-left: 4px;
  font-size: 9px;
  font-weight: 700;
  color: ${colors.pink};
`;
