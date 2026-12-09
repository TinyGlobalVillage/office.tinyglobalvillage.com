// MeshVpnControlModal's styles — moved out of MeshVpnControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Row = styled.div`
  display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
`;

export const Col = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem;
`;

export const StatusPill = styled.span<{ $tone: "ok" | "warn" | "muted" }>`
  display: inline-flex; align-items: center;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid ${p =>
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.5)` :
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.5)` :
    "var(--t-border)"};
  color: ${p =>
    p.$tone === "ok" ? colors.cyan :
    p.$tone === "warn" ? colors.pink :
    "var(--t-textFaint)"};
  background: ${p =>
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.08)` :
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.08)` :
    "transparent"};
`;

export const Label = styled.span`
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const Note = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  line-height: 1.55;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;

export const ActionBtn = styled.button`
  padding: 0.3rem 0.6rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: rgba(${rgb.gold}, 0.12);
  color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.5);
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.22); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const DangerBtn = styled.button`
  padding: 0.25rem 0.55rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: rgba(${rgb.pink}, 0.1);
  color: ${colors.pink};
  border: 1px solid rgba(${rgb.pink}, 0.5);
  &:hover:not(:disabled) { background: rgba(${rgb.pink}, 0.2); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const Select = styled.select`
  padding: 0.3rem 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
  background: rgba(0,0,0,0.25);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.5); }
`;

export const NumberInput = styled.input`
  width: 7rem;
  padding: 0.3rem 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
  background: rgba(0,0,0,0.25);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.5); }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
  th, td {
    text-align: left;
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid var(--t-border);
    font-family: var(--font-geist-mono), monospace;
  }
  th {
    font-size: 0.625rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--t-textFaint);
    font-weight: 700;
  }
  td { color: var(--t-text); }
`;

export const SecretBox = styled.div`
  padding: 0.6rem 0.75rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.08);
  border: 1px solid rgba(${rgb.gold}, 0.5);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
  color: ${colors.gold};
  word-break: break-all;
  display: flex; align-items: center; gap: 0.5rem;
`;

export const Timestamp = styled.code`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;
