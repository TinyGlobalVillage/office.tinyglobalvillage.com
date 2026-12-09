// DeployTargetsControlModal's styles — moved out of DeployTargetsControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Body = styled.div`display: flex; flex-direction: column; gap: 10px;`;
export const Row = styled.div`display: flex; align-items: center; gap: 6px; flex-wrap: wrap;`;
export const Ord = styled.span`font-size: 11px; font-weight: 700; color: rgba(232,232,239,0.45); width: 1.2rem; text-align: right;`;
export const In = styled.input`
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.14); border-radius: 7px;
  color: #e8e8ef; font-size: 12px; padding: 6px 8px; outline: none;
  &:focus { border-color: rgba(120,200,255,0.5); }
`;
export const IconBtn = styled.button`
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 6px;
  color: rgba(232,232,239,0.7); font-size: 12px; width: 26px; height: 28px; cursor: pointer;
  &:disabled { opacity: 0.35; cursor: default; }
`;
export const AddBtn = styled.button`
  align-self: flex-start; background: rgba(120,200,255,0.12); border: 1px solid rgba(120,200,255,0.3);
  color: #cfe9ff; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer;
`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;
export const Muted = styled.div`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const Toggle = styled.div`display: inline-flex; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; overflow: hidden; width: fit-content;`;
export const TBtn = styled.button<{ $active: boolean }>`
  background: ${(p) => (p.$active ? "rgba(120,200,255,0.18)" : "transparent")};
  color: ${(p) => (p.$active ? "#cfe9ff" : "rgba(232,232,239,0.6)")};
  border: none; padding: 8px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const SaveBtn = styled.button`
  background: rgba(80,220,140,0.16); border: 1px solid rgba(80,220,140,0.4); color: #7ff0b0;
  border-radius: 8px; padding: 8px 16px; font-size: 12.5px; font-weight: 650; cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
`;
