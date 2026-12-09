// WorkshopOnboardingWizard's styles — moved out of WorkshopOnboardingWizard.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { StepStatus } from "./WorkshopOnboardingWizard";

/* ── Styled (mirrors DemoModeControlModal) ─────────────────────── */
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
export const Btn = styled.button<{ $tone?: "ok" | "warn" | "danger" }>`
  background:${(p) => (p.$tone === "danger" ? `rgba(${rgb.red},.12)` : p.$tone === "warn" ? `rgba(${rgb.gold},.12)` : `rgba(${rgb.cyan},.14)`)};
  border:1px solid ${(p) => (p.$tone === "danger" ? `rgba(${rgb.red},.5)` : p.$tone === "warn" ? `rgba(${rgb.gold},.5)` : `rgba(${rgb.cyan},.55)`)};
  color:${(p) => (p.$tone === "danger" ? colors.red : p.$tone === "warn" ? colors.gold : colors.cyan)};
  font-size:.74rem;font-weight:700;padding:.4rem .7rem;border-radius:.4rem;cursor:pointer;
  align-self:flex-start;
  &:disabled{opacity:.4;cursor:not-allowed;}
`;
export const OneLiner = styled.code`
  display:block;padding:.6rem .75rem;border-radius:.5rem;background:rgba(0,0,0,.35);
  border:1px solid rgba(${rgb.cyan},.3);font-size:.72rem;line-height:1.5;
  word-break:break-all;user-select:all;
`;
export const StepRow = styled.div<{ $s: StepStatus }>`
  display:flex;gap:.6rem;align-items:baseline;font-size:.82rem;padding:.3rem .5rem;
  border-radius:.4rem;
  color:${(p) => (p.$s === "ok" ? colors.green : p.$s === "fail" ? colors.red : p.$s === "run" ? colors.cyan : "var(--t-textFaint)")};
  background:rgba(${(p) => (p.$s === "fail" ? rgb.red : p.$s === "run" ? rgb.cyan : "0,0,0")},${(p) => (p.$s === "pending" ? "0" : ".07")});
`;
export const StepDetail = styled.span`font-size:.72rem;color:var(--t-textFaint);`;
export const Mark = styled.span`width:1.1rem;flex:0 0 auto;text-align:center;font-weight:700;`;
