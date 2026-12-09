// DemoModeControlModal's styles — moved out of DemoModeControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { JobInstance, Job } from "./DemoModeControlModal";

/* ── Styled ─────────────────────────────────────────────────────── */
export const Stack = styled.div`display:flex;flex-direction:column;gap:1rem;`;
export const Section = styled.section`
  display:flex;flex-direction:column;gap:.55rem;padding:.875rem 1rem;
  border:1px solid rgba(${rgb.cyan},.2);border-radius:.625rem;background:rgba(${rgb.cyan},.04);
`;
export const SectionTitle = styled.h3`
  margin:0 0 .1rem;font-size:.6875rem;font-weight:700;text-transform:uppercase;
  letter-spacing:.12em;color:${colors.cyan};
`;
export const Hint = styled.div`font-size:.78rem;color:var(--t-textFaint);line-height:1.55;`;
export const Row = styled.div`display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;`;
export const PillRow = styled.div`display:flex;gap:1rem;align-items:center;flex-wrap:wrap;justify-content:flex-start;`;
export const Select = styled.select`
  background:rgba(0,0,0,.25);color:var(--t-text);border:1px solid rgba(${rgb.cyan},.35);
  border-radius:.4rem;padding:.4rem .55rem;font-size:.8rem;min-width:14rem;
  &:disabled{opacity:.5;}
`;
export const CheckGrid = styled.div`
  display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:.35rem;
`;
export const CheckItem = styled.label<{ $on: boolean }>`
  display:flex;gap:.5rem;align-items:center;font-size:.8rem;cursor:pointer;
  padding:.35rem .5rem;border-radius:.4rem;user-select:none;
  border:1px solid rgba(${(p) => (p.$on ? rgb.cyan : "255,255,255")},${(p) => (p.$on ? ".5" : ".08")});
  background:rgba(${rgb.cyan},${(p) => (p.$on ? ".1" : "0")});
  input{accent-color:${colors.cyan};}
`;
export const Btn = styled.button<{ $tone?: "ok" | "warn" | "danger" }>`
  background:${(p) => (p.$tone === "danger" ? `rgba(${rgb.red},.12)` : p.$tone === "warn" ? `rgba(${rgb.gold},.12)` : `rgba(${rgb.cyan},.14)`)};
  border:1px solid ${(p) => (p.$tone === "danger" ? `rgba(${rgb.red},.5)` : p.$tone === "warn" ? `rgba(${rgb.gold},.5)` : `rgba(${rgb.cyan},.55)`)};
  color:${(p) => (p.$tone === "danger" ? colors.red : p.$tone === "warn" ? colors.gold : colors.cyan)};
  font-size:.74rem;font-weight:700;padding:.4rem .7rem;border-radius:.4rem;cursor:pointer;
  &:disabled{opacity:.4;cursor:not-allowed;}
`;
export const Card = styled.div`
  display:flex;flex-direction:column;gap:.4rem;
  padding:.6rem .75rem;border:1px solid rgba(${rgb.cyan},.15);border-radius:.5rem;
  background:rgba(0,0,0,.2);font-size:.8rem;
`;
export const CardHead = styled.div`display:flex;gap:.6rem;align-items:center;justify-content:space-between;flex-wrap:wrap;`;
export const SiteRow = styled.div`display:grid;grid-template-columns:auto 1fr auto;gap:.35rem .6rem;align-items:center;`;
export const Dot = styled.span<{ $s: JobInstance["status"] | Job["status"] }>`
  width:.6rem;height:.6rem;border-radius:50%;display:inline-block;flex:0 0 auto;
  background:${(p) => (p.$s === "ready" || p.$s === "up" ? "#3ad07a" : p.$s === "starting" ? colors.gold : p.$s === "down" || p.$s === "stopping" ? "var(--t-textFaint)" : colors.red)};
  box-shadow:0 0 6px ${(p) => (p.$s === "ready" || p.$s === "up" ? "#3ad07a" : p.$s === "starting" ? colors.gold : "transparent")};
  animation:${(p) => (p.$s === "starting" || p.$s === "stopping" ? "dp-pulse 1s infinite" : "none")};
  @keyframes dp-pulse{0%,100%{opacity:1;}50%{opacity:.35;}}
`;
export const Link = styled.a`color:${colors.cyan};font-family:ui-monospace,monospace;text-decoration:none;&:hover{text-decoration:underline;}`;
export const Mono = styled.div`font-family:ui-monospace,monospace;font-size:.72rem;color:var(--t-textFaint);`;
export const Badge = styled.span<{ $kind?: "local" | "rcs" | "prepared" }>`
  font-size:.6rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;
  padding:.1rem .4rem;border-radius:999px;
  background:rgba(${(p) => (p.$kind === "rcs" ? rgb.gold : rgb.cyan)},.16);
  color:${(p) => (p.$kind === "rcs" ? colors.gold : colors.cyan)};
  border:1px solid rgba(${(p) => (p.$kind === "rcs" ? rgb.gold : rgb.cyan)},.4);
`;
export const Meter = styled.div`
  display:flex;gap:1rem;font-family:ui-monospace,monospace;font-size:.72rem;color:var(--t-textFaint);
`;
export const Toast = styled.div<{ $tone: "ok" | "err" }>`
  font-size:.75rem;padding:.4rem .6rem;border-radius:.3rem;white-space:pre-wrap;font-family:ui-monospace,monospace;
  background:${(p) => (p.$tone === "ok" ? `rgba(${rgb.cyan},.1)` : `rgba(${rgb.red},.12)`)};
  color:${(p) => (p.$tone === "ok" ? colors.cyan : colors.red)};
`;
