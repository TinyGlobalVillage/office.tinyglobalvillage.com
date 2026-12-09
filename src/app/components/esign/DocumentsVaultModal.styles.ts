// DocumentsVaultModal's styles — moved out of DocumentsVaultModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const GAP = 12;

// ── styled ──────────────────────────────────────────────────────────────────────
export const Backdrop = styled.div`
  position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,0.66); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
`;
export const Panel = styled.div`
  width: min(1000px, 100%); max-height: 90vh; display: flex; flex-direction: column;
  background: #0d0d12; border: 1px solid rgba(120,200,255,0.18); border-radius: 14px;
  box-shadow: 0 24px 80px rgba(0,0,0,0.6); color: #e8e8ef; overflow: hidden;
`;
export const Header = styled.div`
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
  padding: 20px 22px; border-bottom: 1px solid rgba(255,255,255,0.07);
`;
export const Title = styled.h2`margin: 0; font-size: 18px; font-weight: 650;`;
export const Sub = styled.p`margin: 4px 0 0; font-size: 12.5px; color: rgba(232,232,239,0.55);`;
export const CloseBtn = styled.button`
  flex: 0 0 auto; background: transparent; border: none; color: rgba(232,232,239,0.6);
  cursor: pointer; padding: 4px; border-radius: 6px;
  &:hover { color: #fff; background: rgba(255,255,255,0.06); }
`;
export const SearchRow = styled.div`display: flex; align-items: center; gap: 12px; padding: 14px 22px 0;`;
export const FilterRow = styled.div`padding: 12px 22px 0;`;
export const SearchInput = styled.input`
  flex: 1 1 auto; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px; color: #e8e8ef; padding: 9px 12px; font-size: 13px; outline: none;
  &:focus { border-color: rgba(120,200,255,0.5); }
`;
export const Count = styled.div`flex: 0 0 auto; font-size: 12px; color: rgba(232,232,239,0.5); font-variant-numeric: tabular-nums;`;
export const Note = styled.div`margin: 12px 22px 0; padding: 9px 12px; border-radius: 8px; font-size: 12.5px; background: rgba(120,200,255,0.1); border: 1px solid rgba(120,200,255,0.28); color: #cfe9ff; cursor: pointer;`;
export const Body = styled.div`padding: 16px 22px 22px; overflow-y: auto;`;
export const Dim = styled.div`font-size: 12.5px; color: rgba(232,232,239,0.45); padding: 8px 0;`;
export const Grid = styled.div`display: grid; gap: ${GAP}px;`;
export const Card = styled.div`
  display: flex; flex-direction: column; gap: 5px; padding: 12px 13px 13px;
  border: 1px solid rgba(255,255,255,0.09); border-radius: 11px; background: rgba(255,255,255,0.02);
  transition: border-color 0.15s, background 0.15s;
  &:hover { border-color: rgba(120,200,255,0.35); background: rgba(120,200,255,0.04); }
`;
export const TopRow = styled.div`display: flex; align-items: flex-start; justify-content: space-between;`;
export const CardIcon = styled.div`color: #7fd0ff;`;
export const DeleteBtn = styled.button`
  background: transparent; border: none; color: rgba(232,232,239,0.4); cursor: pointer;
  padding: 3px; border-radius: 6px; line-height: 0;
  &:hover { color: #ff9a9a; background: rgba(255,90,90,0.12); }
`;
export const CardTitle = styled.div`font-size: 13px; font-weight: 650; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;`;
export const CardMeta = styled.div`font-size: 11px; color: rgba(232,232,239,0.5); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const CardActions = styled.div`display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap;`;
export const ActBtn = styled.button`
  font-size: 11px; font-weight: 600; text-decoration: none; cursor: pointer;
  color: #cfe9ff; background: rgba(120,200,255,0.12); border: 1px solid rgba(120,200,255,0.28);
  padding: 5px 11px; border-radius: 7px;
  &:hover { background: rgba(120,200,255,0.2); border-color: rgba(120,200,255,0.5); }
`;
export const StatusPill = styled.span<{ $s: string }>`
  align-self: flex-start; font-size: 10.5px; font-weight: 650; padding: 2px 9px; border-radius: 999px;
  ${(p) =>
    p.$s === "signed"
      ? "background: rgba(80,220,140,0.14); color: #7ff0b0; border: 1px solid rgba(80,220,140,0.35);"
      : p.$s === "ready"
      ? "background: rgba(120,200,255,0.12); color: #bfe4ff; border: 1px solid rgba(120,200,255,0.3);"
      : "background: rgba(255,200,80,0.12); color: #ffd587; border: 1px solid rgba(255,200,80,0.3);"}
`;
export const Pager = styled.div`display: flex; align-items: center; justify-content: center; gap: 14px; padding: 18px 0 4px;`;
export const PagerBtn = styled.button`
  width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04);
  color: rgba(232,232,239,0.7); cursor: pointer;
  &:hover:not(:disabled) { border-color: rgba(120,200,255,0.5); color: #cfe9ff; }
  &:disabled { opacity: 0.3; cursor: default; }
`;
export const PagerInfo = styled.div`font-size: 12px; font-variant-numeric: tabular-nums; color: rgba(232,232,239,0.6);`;
