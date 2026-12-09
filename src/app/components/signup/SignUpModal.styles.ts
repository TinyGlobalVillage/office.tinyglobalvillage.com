// SignUpModal's styles — moved out of SignUpModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import type { Signup } from "./SignUpModal";

export const Form = styled.form`display: flex; flex-direction: column; gap: 0.9rem;`;
export const Field = styled.label`display: flex; flex-direction: column; gap: 0.35rem;`;
export const Row = styled.div`display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;`;
export const Msg = styled.div<{ $tone: "ok" | "error" | "info" }>`
  padding: 0.7rem 0.9rem; border-radius: 0.75rem; font-size: 0.82rem; line-height: 1.45; color: var(--t-text);
  background: rgba(${(p) => rgb[p.$tone === "ok" ? "green" : p.$tone === "error" ? "red" : "cyan"]}, 0.08);
  border: 1px solid rgba(${(p) => rgb[p.$tone === "ok" ? "green" : p.$tone === "error" ? "red" : "cyan"]}, 0.3);
`;
export const FreeRow = styled.div`
  display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.7rem 0.9rem; border-radius: 0.75rem; font-size: 0.82rem; line-height: 1.45;
  color: var(--t-text); background: rgba(${rgb.cyan}, 0.06); border: 1px solid rgba(${rgb.cyan}, 0.25);
  input { margin-top: 0.2rem; accent-color: ${colors.cyan}; width: 1rem; height: 1rem; flex: none; }
  label { cursor: pointer; }
`;
export const Steps = styled.ol`
  margin: 0; padding: 0 0 0 1.1rem; font-size: 0.8rem; line-height: 1.6; color: var(--t-textMuted);
`;
export const List = styled.div`display: flex; flex-direction: column; gap: 0.35rem; margin-top: 0.4rem;`;
export const Item = styled.div`
  display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.7rem; border-radius: 0.6rem; min-width: 0;
  background: var(--t-inputBg); border: 1px solid var(--t-border); font-size: 0.8rem;
  .who { flex: 1; min-width: 0; }
  .n { font-weight: 700; color: var(--t-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .e { color: var(--t-textFaint); font-size: 0.74rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
export const Pill = styled.span<{ $s: Signup["status"] }>`
  flex: none; font-size: 0.62rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 0.2rem 0.5rem; border-radius: 999px;
  color: ${(p) => colors[p.$s === "joined" ? "green" : p.$s === "sent" ? "cyan" : "orange"]};
  background: rgba(${(p) => rgb[p.$s === "joined" ? "green" : p.$s === "sent" ? "cyan" : "orange"]}, 0.12);
`;
export const LinkBtn = styled.button`
  all: unset; cursor: pointer; flex: none; font-size: 0.74rem; font-weight: 600; color: ${colors.cyan}; padding: 0.15rem 0.3rem; border-radius: 0.3rem;
  &:hover { text-decoration: underline; }
  &:focus-visible { outline: 2px solid rgba(${rgb.cyan}, 0.7); }
  &:disabled { opacity: 0.4; cursor: default; text-decoration: none; }
`;
