// DocumentChooser's styles — moved out of DocumentChooser.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

// ── styled ──────────────────────────────────────────────────────────────────────
// One tier above the wizard (1000) so it reads as the wizard's own prompt, under the
// confirm (12000) and the prep room.
export const Backdrop = styled.div`
  position: fixed; inset: 0; z-index: 1010;
  background: rgba(0,0,0,0.55); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
`;
export const Panel = styled.div`
  width: min(600px, 100%); max-height: 86vh; display: flex; flex-direction: column;
  background: #0d0d12; border: 1px solid rgba(120,200,255,0.18); border-radius: 14px;
  box-shadow: 0 24px 80px rgba(0,0,0,0.6); color: #e8e8ef; overflow: hidden;
  --checkbox-label: rgba(232,232,239,0.85);
`;
export const Header = styled.div`
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
  padding: 18px 20px 14px; border-bottom: 1px solid rgba(255,255,255,0.07);
`;
export const Title = styled.h2`margin: 0; font-size: 17px; font-weight: 650;`;
export const Sub = styled.p`margin: 4px 0 0; font-size: 12.5px; line-height: 1.45; color: rgba(232,232,239,0.55);`;
export const Tabs = styled.div`padding: 12px 20px 0;`;
export const Body = styled.div`
  flex: 1 1 auto; min-height: 0; overflow: auto; padding: 14px 20px 20px;
  display: flex; flex-direction: column; gap: 14px;
`;
export const Group = styled.div`display: flex; flex-direction: column; gap: 6px;`;
export const GroupLabel = styled.div`
  font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: rgba(232,232,239,0.5); margin-bottom: 2px;
`;
export const Row = styled.div<{ $busy: boolean }>`
  display: flex; align-items: center; gap: 12px; padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.08); border-radius: 10px;
  background: ${(p) => (p.$busy ? "rgba(120,200,255,0.08)" : "rgba(255,255,255,0.03)")};
  transition: background 0.15s ease;
  &:hover { background: rgba(255,255,255,0.05); }
`;
export const RowIcon = styled.div`flex: 0 0 auto; color: rgba(120,200,255,0.9); display: flex;`;
export const RowText = styled.div`flex: 1 1 auto; min-width: 0;`;
export const RowTitle = styled.div`font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`;
export const RowMeta = styled.div`margin-top: 2px; font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const RowActions = styled.div`flex: 0 0 auto; display: flex; align-items: center; gap: 4px;`;
export const Empty = styled.div`
  font-size: 12.5px; line-height: 1.5; color: rgba(232,232,239,0.5); padding: 8px 2px;
`;
export const Err = styled.div`
  padding: 8px 12px; border-radius: 8px; font-size: 12.5px; cursor: pointer;
  background: rgba(255,110,110,0.12); border: 1px solid rgba(255,110,110,0.35); color: #ffb3b3;
`;
export const KeepRow = styled.div`display: flex; align-items: center; gap: 12px; flex-wrap: wrap;`;
export const KeepHint = styled.span`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
