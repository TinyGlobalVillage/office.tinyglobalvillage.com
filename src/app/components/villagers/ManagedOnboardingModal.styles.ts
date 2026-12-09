// ManagedOnboardingModal's styles — moved out of ManagedOnboardingModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import { ModalBackdrop } from "@/app/styled";

/* ── styles ─────────────────────────────────────────────────────────────── */
// Stripe's embedded Connect components break when ANY ancestor has a CSS filter/backdrop-filter/
// transform/perspective — those create a containing block that misroutes pointer hit-testing into the
// iframe, so the onboarding form renders but is 100% unclickable. The shared ModalBackdrop applies
// `backdrop-filter: blur(6px)`; we override it to none ONLY for this modal so the embed is interactive.
export const FlatBackdrop = styled(ModalBackdrop)`backdrop-filter: none; -webkit-backdrop-filter: none;`;
export const Sub = styled.div`font-size: 0.75rem; color: var(--t-textFaint); letter-spacing: 0.04em; margin-top: 0.125rem;`;
export const Stack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
export const Label = styled.div`font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: ${colors.gold}; margin-bottom: 0.35rem;`;
export const SearchInput = styled.input`width: 100%; padding: 0.5rem 0.65rem; background: rgba(0,0,0,0.3); border: 1px solid var(--t-border); border-radius: 0.45rem; color: var(--t-text); font-size: 0.85rem; &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }`;
export const Results = styled.div`margin-top: 0.4rem; display: flex; flex-direction: column; border: 1px solid var(--t-border); border-radius: 0.45rem; overflow: hidden; max-height: 14rem; overflow-y: auto;`;
export const ResultRow = styled.button`display: flex; flex-direction: column; gap: 0.1rem; text-align: left; padding: 0.5rem 0.65rem; background: transparent; border: 0; border-bottom: 1px solid rgba(${rgb.gold}, 0.08); cursor: pointer; color: var(--t-text); font-size: 0.8rem; &:hover { background: rgba(${rgb.cyan}, 0.08); } &:last-child { border-bottom: 0; }`;
export const Dim = styled.span`color: var(--t-textFaint); font-size: 0.72rem;`;
export const Card = styled.div`display: flex; flex-direction: column; gap: 0.7rem; padding: 0.85rem 1rem; border: 1px solid rgba(${rgb.gold}, 0.18); border-radius: 0.625rem; background: rgba(${rgb.gold}, 0.04);`;
export const Head = styled.div`display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.85rem;`;
export const Mono = styled.span`font-family: var(--font-geist-mono), monospace; color: ${colors.cyan}; font-size: 0.72rem;`;
export const Note = styled.div`font-size: 0.72rem; line-height: 1.45; color: var(--t-textFaint);`;
export const FieldRow = styled.div`display: flex; gap: 0.5rem; flex-wrap: wrap;`;
export const ChargeRow = styled.div`display: flex; gap: 0.5rem; align-items: flex-end; flex-wrap: wrap;`;
export const Field = styled.div<{ $narrow?: boolean }>`display: flex; flex-direction: column; gap: 0.2rem; flex: ${(p) => (p.$narrow ? "0 0 6rem" : "1 1 12rem")};`;
export const FLabel = styled.div`font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
export const TextInput = styled.input`width: 100%; padding: 0.4rem 0.55rem; background: rgba(0,0,0,0.3); border: 1px solid var(--t-border); border-radius: 0.375rem; color: var(--t-text); font-size: 0.8rem; &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }`;
export const Actions = styled.div`display: flex; gap: 0.5rem; flex-wrap: wrap;`;
export const PrimaryBtn = styled.button`padding: 0.45rem 1rem; font-size: 0.8rem; border-radius: 0.4rem; cursor: pointer; background: rgba(${rgb.cyan}, 0.14); border: 1px solid rgba(${rgb.cyan}, 0.55); color: ${colors.cyan}; &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.24); } &:disabled { opacity: 0.5; cursor: not-allowed; }`;
export const SecondaryBtn = styled.button`padding: 0.4rem 0.85rem; font-size: 0.78rem; border-radius: 0.4rem; cursor: pointer; background: transparent; border: 1px solid var(--t-border); color: var(--t-text); &:hover:not(:disabled) { border-color: rgba(${rgb.cyan}, 0.5); } &:disabled { opacity: 0.5; }`;
// No max-height / overflow here ON PURPOSE: Stripe's embedded onboarding renders its own dropdowns
// (e.g. Business location) as in-flow popovers, and a nested clipping container would cut them off
// below the fold — they'd be unreachable. Let the embed size itself; ModalBody (overflow-y:auto) scrolls.
export const EmbedWrap = styled.div`background: var(--t-bg); border: 1px solid var(--t-border); border-radius: 0.5rem; padding: 0.25rem;`;
export const ErrText = styled.div`font-size: 0.75rem; color: ${colors.pink};`;
export const OkText = styled.div`font-size: 0.75rem; color: #4ade80;`;
export const StatePill = styled.div<{ $tone: "pending" | "ready" }>`align-self: flex-start; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 999px; border: 1px solid ${(p) => (p.$tone === "ready" ? "rgba(74,222,128,0.5)" : "rgba(245,158,11,0.5)")}; background: ${(p) => (p.$tone === "ready" ? "rgba(74,222,128,0.1)" : "rgba(245,158,11,0.1)")}; color: ${(p) => (p.$tone === "ready" ? "#4ade80" : "#f59e0b")};`;
export const PreviewBar = styled.div<{ $on: boolean }>`display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.65rem 0.85rem; border-radius: 0.55rem; border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.4)` : "rgba(245,158,11,0.5)")}; background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.06)` : "rgba(245,158,11,0.08)")};`;
export const PreviewTitle = styled.div`font-size: 0.82rem; font-weight: 700; color: var(--t-text); margin-bottom: 0.15rem;`;
export const Toggle = styled.button<{ $on: boolean }>`display: flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.55rem; border-radius: 999px; cursor: pointer; border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.55)` : "rgba(245,158,11,0.55)")}; background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "rgba(245,158,11,0.12)")};`;
export const Knob = styled.span<{ $on: boolean }>`width: 0.6rem; height: 0.6rem; border-radius: 50%; background: ${(p) => (p.$on ? colors.cyan : "#f59e0b")}; box-shadow: 0 0 8px ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "rgba(245,158,11,0.6)")};`;
export const ToggleLabel = styled.span`font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; color: var(--t-text);`;
