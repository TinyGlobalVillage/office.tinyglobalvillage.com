// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import Link from "next/link";
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Main = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 7rem 1rem 8rem;
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;
  gap: 1.25rem;
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const Title = styled.h1`
  font-size: 2rem;
  color: ${colors.pink};
  text-shadow: 0 0 12px rgba(${rgb.pink}, 0.55);
  margin: 0;
`;

export const Sub = styled.p`
  color: rgba(${rgb.pink}, 0.65);
  font-size: 0.9rem;
  margin: 0;
`;

export const NewLink = styled(Link)`
  background: rgba(${rgb.pink}, 0.12);
  border: 1px solid rgba(${rgb.pink}, 0.5);
  color: ${colors.pink};
  padding: 0.5rem 0.9rem;
  border-radius: 0.4rem;
  text-decoration: none;
  font-size: 0.9rem;
  &:hover {
    background: rgba(${rgb.pink}, 0.2);
  }
`;

export const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid rgba(${rgb.pink}, 0.2);
  border-radius: 0.6rem;
  background: rgba(0, 0, 0, 0.35);
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  th, td {
    padding: 0.65rem 0.85rem;
    text-align: left;
    border-bottom: 1px solid rgba(${rgb.pink}, 0.1);
    white-space: nowrap;
  }
  th {
    color: ${colors.gold};
    font-weight: 500;
    background: rgba(${rgb.pink}, 0.05);
    position: sticky;
    top: 0;
  }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: rgba(${rgb.pink}, 0.04); }
`;

export const Pill = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  font-size: 0.72rem;
  border: 1px solid ${(p) => p.$color};
  color: ${(p) => p.$color};
  background: ${(p) => p.$color}1a;
`;

export const Empty = styled.div`
  padding: 3rem 1rem;
  text-align: center;
  color: rgba(${rgb.pink}, 0.55);
  font-size: 0.9rem;
`;

export const ErrorBox = styled.div`
  padding: 1rem;
  border: 1px solid ${colors.red};
  border-radius: 0.4rem;
  color: ${colors.red};
  background: rgba(255, 0, 0, 0.06);
`;

export const SectionTitle = styled.h2`
  font-size: 1.35rem;
  color: ${colors.gold};
  text-shadow: 0 0 10px rgba(${rgb.gold}, 0.45);
  margin: 1.5rem 0 0;
`;

export const MonoId = styled.code`
  font-family: var(--font-geist-mono, ui-monospace, monospace);
  font-size: 0.7rem;
  color: rgba(${rgb.pink}, 0.45);
`;

/* Founding toggle — Lightswitch (mirrors the utils/page.tsx + BackupsControlModal pattern) */
export const LSTrack = styled.button<{ $on: boolean }>`
  appearance: none; border: none; cursor: pointer; position: relative;
  width: 44px; height: 24px; border-radius: 12px; flex-shrink: 0;
  transition: all 0.25s ease;
  background: ${(p) => p.$on
    ? `linear-gradient(90deg, ${colors.gold}55, ${colors.gold}22)`
    : "rgba(120,120,120,0.2)"};
  box-shadow: ${(p) => p.$on
    ? `inset 0 0 6px ${colors.gold}33, 0 0 8px ${colors.gold}22`
    : "inset 0 1px 3px rgba(0,0,0,0.2)"};
  &:focus { outline: none; box-shadow: 0 0 0 2px ${colors.gold}44; }
  &:disabled { opacity: 0.5; cursor: wait; }
`;
export const LSKnob = styled.div<{ $on: boolean }>`
  position: absolute; top: 2px; left: ${(p) => (p.$on ? "22px" : "2px")};
  width: 20px; height: 20px; border-radius: 50%;
  transition: all 0.25s ease;
  background: ${(p) => p.$on
    ? `radial-gradient(circle at 40% 35%, ${colors.gold}ee, ${colors.gold}, ${colors.gold}88)`
    : "radial-gradient(circle at 40% 35%, #888, #555)"};
  box-shadow: ${(p) => p.$on
    ? `0 0 8px ${colors.gold}80, 0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)`
    : "0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)"};
`;
