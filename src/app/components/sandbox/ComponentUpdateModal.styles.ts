// ComponentUpdateModal's styles — moved out of ComponentUpdateModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import type { Preview } from "./ComponentUpdateModal";

// ── styles ──────────────────────────────────────────────────────────────────
export const PINK = "#ff4ecb";
export const Backdrop = styled.div`
  position: fixed; inset: 0; z-index: 200;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
`;
export const Panel = styled.div`
  width: min(680px, 96vw); max-height: 88vh; overflow: auto;
  background: #111118; border: 1px solid rgba(255,255,255,0.14); border-radius: 14px;
  padding: 18px 20px; color: rgba(255,255,255,0.88);
`;
export const Head = styled.div`display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px;`;
export const Kicker = styled.div`font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(255,255,255,0.45);`;
export const H = styled.div`font-size: 15px; margin-top: 2px; code { color: ${PINK}; }`;
export const CloseBtn = styled.button`background: none; border: none; color: rgba(255,255,255,0.5); font-size: 16px; cursor: pointer;`;
export const OutcomeRow = styled.div`display: flex; align-items: center; gap: 8px; margin-bottom: 12px; flex-wrap: wrap;`;
export const OutcomePill = styled.span<{ $o: Preview["outcome"] }>`
  font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px;
  color: ${(p) => (p.$o === "STRUCTURAL_CONFLICT" ? "#ffb86b" : p.$o === "NO_OVERLAY" ? "rgba(255,255,255,0.6)" : "#6ee7a8")};
  border: 1px solid currentColor;
`;
export const Dim = styled.span`font-size: 12px; color: rgba(255,255,255,0.45);`;
export const Section = styled.div`margin: 12px 0; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.07);`;
export const SecLabel = styled.div`font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.4); margin-bottom: 8px;`;
export const Chips = styled.div`display: flex; flex-wrap: wrap; gap: 6px;`;
export const Chip = styled.span<{ $tone: "ok" | "warn" | "info" }>`
  font-size: 11px; padding: 2px 8px; border-radius: 6px;
  background: ${(p) => (p.$tone === "ok" ? "rgba(110,231,168,0.12)" : p.$tone === "warn" ? "rgba(255,184,107,0.14)" : "rgba(110,180,255,0.14)")};
  color: ${(p) => (p.$tone === "ok" ? "#6ee7a8" : p.$tone === "warn" ? "#ffb86b" : "#79b8ff")};
`;
export const FlagRow = styled.div`display: flex; align-items: center; gap: 8px; margin: 6px 0; font-size: 12px; code { color: ${PINK}; }`;
export const FlagDetail = styled.span`color: rgba(255,255,255,0.55);`;
export const RadiusList = styled.div`display: flex; flex-direction: column; gap: 4px; max-height: 180px; overflow: auto;`;
export const RadiusRow = styled.div`font-size: 12px; color: rgba(255,255,255,0.7); code { color: ${PINK}; }`;
export const Actions = styled.div`display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px;`;
export const btn = `font-size: 13px; padding: 8px 16px; border-radius: 8px; cursor: pointer; border: 1px solid rgba(255,255,255,0.18);`;
export const GhostBtn = styled.button`${btn} background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.8);`;
export const ApplyBtn = styled.button`${btn} background: ${PINK}; border-color: ${PINK}; color: #111; font-weight: 700; &:disabled { opacity: 0.5; }`;
export const Note = styled.div`font-size: 13px; color: rgba(255,255,255,0.6); padding: 8px 0;`;
export const OkNote = styled.div`font-size: 13px; color: #6ee7a8; padding: 8px 0;`;
export const FailNote = styled.div`font-size: 13px; color: #ff9a9a; padding: 8px 0;`;
