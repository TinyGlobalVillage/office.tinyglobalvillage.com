// BuildGuardControlModal's styles — moved out of BuildGuardControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Body = styled.div`display: flex; flex-direction: column; gap: 10px;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;
export const Pill = styled.span<{ $on: boolean }>`
  font-size: 11px; font-weight: 650; padding: 3px 10px; border-radius: 999px;
  ${(p) => (p.$on
    ? "background: rgba(80,220,140,0.14); color: #7ff0b0; border: 1px solid rgba(80,220,140,0.35);"
    : "background: rgba(255,200,80,0.12); color: #ffd587; border: 1px solid rgba(255,200,80,0.3);")}
`;
export const Muted = styled.div`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const Toggle = styled.div`display: inline-flex; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; overflow: hidden; width: fit-content;`;
export const TBtn = styled.button<{ $active: boolean }>`
  background: ${(p) => (p.$active ? "rgba(120,200,255,0.18)" : "transparent")};
  color: ${(p) => (p.$active ? "#cfe9ff" : "rgba(232,232,239,0.6)")};
  border: none; padding: 8px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const AuditWrap = styled.div`display: flex; flex-direction: column; gap: 4px;`;
export const AuditTitle = styled.div`font-size: 12px; font-weight: 650; color: rgba(232,232,239,0.7); margin-bottom: 4px;`;
export const AuditRowEl = styled.div`display: flex; align-items: center; gap: 10px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 11.5px;`;
export const AEvent = styled.span<{ $kind?: string }>`
  flex: 0 0 auto; font-weight: 650; text-transform: uppercase; font-size: 10px; letter-spacing: 0.03em;
  color: ${(p) => (p.$kind === "auto_revert_serial" ? "#ff9a9a" : p.$kind === "mode_change" ? "#bfe4ff" : "rgba(232,232,239,0.6)")};
`;
export const AText = styled.span`flex: 1 1 auto; color: rgba(232,232,239,0.6); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const ATime = styled.span`flex: 0 0 auto; color: rgba(232,232,239,0.4); font-variant-numeric: tabular-nums;`;
