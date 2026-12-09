// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled Components ─────────────────────────────────────────── */

export const PageMain = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 7rem 1rem 8rem;
  max-width: 72rem;
  margin: 0 auto;
  width: 100%;
  gap: 1.25rem;
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

export const PageSubtitle = styled.p`
  font-size: 0.75rem;
  color: var(--t-textGhost);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const LastRefreshSpan = styled.span`
  margin-left: 0.5rem;
  color: rgba(255, 255, 255, 0.15);

  [data-theme="light"] & {
    color: var(--t-textGhost);
  }
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const RefreshBtn = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  color: ${colors.cyan};
  background: transparent;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.1);
  }

  [data-theme="light"] & {
    border-color: rgba(${rgb.cyan}, 0.4);
  }
`;

export const SaveListBtn = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  color: ${colors.gold};
  background: transparent;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.gold}, 0.1);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  [data-theme="light"] & {
    border-color: rgba(${rgb.gold}, 0.4);
  }
`;

export const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
`;

export const SummaryCard = styled.div<{ $color: string }>`
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => p.$color}22;

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: ${(p) => p.$color}33;
  }
`;

export const SummaryLabel = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const SummaryCount = styled.span<{ $color: string }>`
  font-size: 1.125rem;
  font-weight: 700;
  color: ${(p) => p.$color};
`;

export const ProcessList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const SkeletonRow = styled.div`
  height: 4rem;
  border-radius: 0.75rem;
  background: var(--t-inputBg);
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

export const ProcessRowWrapper = styled.div<{ $statusColor: string }>`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  transition: all 0.15s;
  background: linear-gradient(44deg, hsla(190, 100%, 12%, 0.35), rgba(0, 0, 0, 0.7));
  border: 1px solid ${(p) => p.$statusColor}18;

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: ${(p) => p.$statusColor}33;
  }
`;

export const StatusDot = styled.div<{ $color: string; $glow: boolean }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  flex-shrink: 0;
  background: ${(p) => p.$color};
  box-shadow: ${(p) => (p.$glow ? `0 0 6px ${p.$color}` : "none")};
`;

export const ProcNameWrap = styled.div`
  flex: 1;
  min-width: 0;
`;

export const ProcNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

export const ProcName = styled.span`
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--t-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ProcId = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  font-family: monospace;
`;

export const ProcPort = styled.span`
  font-size: 0.75rem;
  font-family: monospace;
  color: ${colors.cyan};
`;

export const ProcMetaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.125rem;
`;

export const ProcStatus = styled.span<{ $color: string }>`
  font-size: 0.75rem;
  color: ${(p) => p.$color};
`;

export const ProcUptime = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const ProcRestarts = styled.span`
  font-size: 0.75rem;
  color: rgba(${rgb.gold}, 0.7);
`;

export const StatsWrap = styled.div`
  display: none;
  align-items: center;
  gap: 1.5rem;
  font-size: 0.75rem;
  font-family: monospace;
  color: var(--t-textGhost);

  @media (min-width: 640px) {
    display: flex;
  }
`;

export const ActionsWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-shrink: 0;
`;

export const ActionButton = styled.button<{ $color: string }>`
  padding: 0.25rem 0.625rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => p.$color}18;
  border: 1px solid ${(p) => p.$color}33;
  color: ${(p) => p.$color};

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    background: ${(p) => p.$color}30;
  }

  [data-theme="light"] & {
    background: ${(p) => p.$color}12;
    border-color: ${(p) => p.$color}44;
  }
`;
