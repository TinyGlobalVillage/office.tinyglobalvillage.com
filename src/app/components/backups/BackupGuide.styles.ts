// BackupGuide's styles — moved out of BackupGuide.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.section`
  display: flex; flex-direction: column; gap: 1.25rem;
  padding: 1.25rem 1.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.75rem;
  background: linear-gradient(
    180deg,
    rgba(${rgb.gold}, 0.06) 0%,
    rgba(${rgb.gold}, 0.02) 100%
  );
  box-shadow: inset 0 0 30px rgba(${rgb.gold}, 0.04);
`;

export const Title = styled.h2`
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: ${colors.gold};
  text-shadow: 0 0 8px rgba(${rgb.gold}, 0.4);
  display: flex; align-items: center; gap: 0.5rem;
`;

export const Lede = styled.p`
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--t-text);
  font-style: italic;
  border-left: 2px solid rgba(${rgb.gold}, 0.5);
  padding-left: 0.875rem;
`;

export const H3 = styled.h3`
  margin: 0.25rem 0 -0.25rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${colors.gold};
  display: flex; align-items: center; gap: 0.5rem;
  &::before {
    content: "";
    width: 0.4rem; height: 0.4rem; border-radius: 50%;
    background: ${colors.gold};
    box-shadow: 0 0 8px ${colors.gold};
  }
`;

export const Para = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.65;
  color: var(--t-text);
`;

export const Group = styled.div`
  display: flex; flex-direction: column; gap: 0.6rem;
`;

export const TierCard = styled.div<{ $accent?: "gold" | "soft" }>`
  padding: 0.75rem 0.875rem;
  border: 1px solid rgba(${rgb.gold}, ${(p) => p.$accent === "soft" ? 0.15 : 0.25});
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.025);
`;

export const TierHead = styled.div`
  display: flex; align-items: baseline; flex-wrap: wrap; gap: 0.4rem 0.75rem;
  margin-bottom: 0.4rem;
`;

export const TierName = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  color: ${colors.gold};
  letter-spacing: 0.04em;
`;

export const TierMeta = styled.span`
  font-size: 0.7rem;
  color: var(--t-textGhost);
  font-family: ui-monospace, "SF Mono", monospace;
`;

export const TierBody = styled.div`
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--t-text);
  & code {
    font-family: ui-monospace, "SF Mono", monospace;
    font-size: 0.72rem;
    padding: 0.05rem 0.35rem;
    border-radius: 0.25rem;
    background: rgba(${rgb.gold}, 0.1);
    color: ${colors.gold};
  }
`;

export const Steps = styled.ol`
  margin: 0.4rem 0;
  padding: 0 0 0 1.2rem;
  display: flex; flex-direction: column; gap: 0.3rem;
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--t-text);

  & li::marker {
    color: ${colors.gold};
    font-weight: 700;
  }
  & code {
    font-family: ui-monospace, "SF Mono", monospace;
    font-size: 0.72rem;
    padding: 0.05rem 0.3rem;
    border-radius: 0.25rem;
    background: rgba(${rgb.gold}, 0.1);
    color: ${colors.gold};
  }
`;

export const TableShell = styled.div`
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.5rem;
  overflow: hidden;
  font-size: 0.75rem;
`;

export const Tbl = styled.table`
  width: 100%;
  border-collapse: collapse;
  & th, & td {
    padding: 0.45rem 0.65rem;
    text-align: left;
    border-bottom: 1px solid rgba(${rgb.gold}, 0.1);
    line-height: 1.45;
  }
  & th {
    font-size: 0.65rem; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${colors.gold};
    background: rgba(${rgb.gold}, 0.08);
  }
  & td {
    color: var(--t-text);
  }
  & tr:last-child td { border-bottom: none; }
  & code {
    font-family: ui-monospace, monospace; font-size: 0.7rem;
    color: ${colors.gold};
  }
`;

export const Callout = styled.div<{ $kind?: "tip" | "warn" }>`
  display: flex; gap: 0.6rem; align-items: flex-start;
  padding: 0.65rem 0.875rem;
  border-radius: 0.5rem;
  font-size: 0.78rem;
  line-height: 1.55;
  border: 1px solid ${(p) => p.$kind === "warn"
    ? `rgba(${rgb.red}, 0.3)`
    : `rgba(${rgb.gold}, 0.25)`};
  background: ${(p) => p.$kind === "warn"
    ? `rgba(${rgb.red}, 0.06)`
    : `rgba(${rgb.gold}, 0.04)`};
  color: var(--t-text);

  & > .glyph {
    flex-shrink: 0;
    color: ${(p) => p.$kind === "warn" ? colors.red : colors.gold};
    font-weight: 700;
  }
`;

export const RecoveryGrid = styled.div`
  display: grid; gap: 0.6rem;
  grid-template-columns: 1fr;
  @media (min-width: 700px) { grid-template-columns: 1fr 1fr; }
`;

export const Scenario = styled.div`
  padding: 0.65rem 0.85rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.5rem;
  font-size: 0.78rem;
  line-height: 1.55;
  background: rgba(0,0,0,0.15);

  & .head {
    display: block;
    font-weight: 700; color: ${colors.gold};
    margin-bottom: 0.3rem;
    font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase;
  }
`;
