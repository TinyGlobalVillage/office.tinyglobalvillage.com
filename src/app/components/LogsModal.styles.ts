// LogsModal's styles — moved out of LogsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── Local styled ──────────────────────────────────────────────── */

export const TabPill = styled.button<{ $active?: boolean }>`
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.15)` : "transparent")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.4)` : "var(--t-borderStrong)")};
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textFaint)")};
`;

export const SidebarWrap = styled.div`
  display: flex;
  flex-direction: column;
  width: 13rem;
  flex-shrink: 0;
  overflow-y: auto;
  padding: 0.5rem 0;
  border-right: 1px solid var(--t-border);
  scrollbar-width: thin;
`;

export const DateBtn = styled.button<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  padding: 0.625rem 1rem;
  text-align: left;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
  border-left: 2px solid ${(p) => (p.$active ? colors.pink : "transparent")};
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.12)` : "transparent")};

  &:hover {
    background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.12)` : "var(--t-inputBg)")};
  }
`;

export const DateLabel = styled.span<{ $active?: boolean }>`
  font-size: 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  font-weight: 700;
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textMuted)")};
`;

export const DateMeta = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
  margin-top: 0.125rem;
`;

export const SidebarPager = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  margin-top: auto;
  border-top: 1px solid var(--t-border);
`;

export const PagerBtn = styled.button`
  font-size: 0.5625rem;
  color: var(--t-textFaint);
  padding: 0 0.25rem;
  border: none;
  background: none;
  cursor: pointer;

  &:hover { color: var(--t-textMuted); }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

export const PagerLabel = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
  flex: 1;
  text-align: center;
`;

export const ViewerWrap = styled.div`
  flex: 1;
  overflow: hidden;
  padding: 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const ViewerControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  flex-shrink: 0;
`;

export const InfoText = styled.span`
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const LoadingText = styled.span`
  font-size: 0.625rem;
  color: ${colors.gold};
  opacity: 0.7;
`;

export const NavBtn = styled.button`
  font-size: 0.625rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  color: var(--t-textFaint);
  border: 1px solid var(--t-borderStrong);
  background: none;
  cursor: pointer;

  &:hover { color: ${colors.cyan}; }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

export const LogPane = styled.div`
  flex: 1;
  overflow-y: auto;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  line-height: 1.55;
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.5);
  min-height: 0;
  scrollbar-width: thin;

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.03);
  }
`;

export const LogLine = styled.div<{ $err?: boolean }>`
  color: ${(p) => (p.$err ? colors.red : "var(--t-textMuted)")};
`;

export const CompressedWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 16rem;
  gap: 1rem;
`;

export const CompressedIcon = styled.span`
  font-size: 1.875rem;
`;

export const CompressedLabel = styled.p`
  font-size: 0.875rem;
  color: var(--t-textMuted);
`;

export const DateTitle = styled.h3`
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--t-textMuted);
`;

export const ArchiveBadge = styled.span`
  font-size: 0.5625rem;
  font-weight: 700;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: rgba(${rgb.gold}, 0.12);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  color: ${colors.gold};
`;

export const CountLabel = styled.span`
  font-size: 0.625rem;
  color: var(--t-textGhost);
`;

export const BodySplit = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

export const EmptyCenter = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  gap: 0.75rem;
  color: var(--t-textGhost);
`;
