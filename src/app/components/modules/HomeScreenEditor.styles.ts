// HomeScreenEditor's styles — moved out of HomeScreenEditor.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);
  gap: 18px;
  height: calc(100vh - 170px);
  min-height: 520px;
  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    height: auto;
  }
`;
export const Side = styled.div`
  overflow-y: auto;
  display: grid;
  align-content: start;
  /* every section keeps its full height and the panel scrolls (a fixed-height grid squeezes overflow:hidden rows) */
  grid-auto-rows: max-content;
  gap: 10px;
  min-height: 0;
  padding-right: 6px;
  min-width: 0;
`;
export const Status = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  font-size: 12.5px;
  opacity: 0.8;
`;
export const Btn = styled.button`
  font: inherit;
  font-size: 12.5px;
  color: inherit;
  background: transparent;
  border: 1px solid rgba(var(--tgv-accent-rgb, 0, 228, 253), 0.4);
  border-radius: 999px;
  padding: 4px 12px;
  cursor: pointer;
`;
export const Modes = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
`;
export const ModeBtn = styled.button<{ $on: boolean }>`
  font: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
  display: grid;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 10px;
  background: ${(p) => (p.$on ? "rgba(var(--tgv-accent-rgb, 0, 228, 253), 0.14)" : "transparent")};
  border: 1px solid rgba(var(--tgv-accent-rgb, 0, 228, 253), ${(p) => (p.$on ? 0.6 : 0.2)});
  b {
    font-size: 13px;
  }
  span {
    font-size: 11.5px;
    opacity: 0.65;
  }
`;
export const Row = styled.label`
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 52px;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  output {
    text-align: right;
    font-variant-numeric: tabular-nums;
    opacity: 0.85;
  }
`;
export const Note = styled.p`
  margin: 0 0 4px;
  font-size: 12px;
  opacity: 0.65;
`;
export const Stage = styled.div`
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(var(--tgv-accent-rgb, 0, 228, 253), 0.25);
  min-height: 420px;
`;
export const StageCap = styled.div`
  position: absolute;
  left: 14px;
  bottom: 12px;
  font-size: 12px;
  opacity: 0.7;
  pointer-events: none;
  z-index: 2;
`;
