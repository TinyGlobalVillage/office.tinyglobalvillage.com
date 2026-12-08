// TrashModal's styles — moved out of TrashModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Empty = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: var(--t-textFaint);
  font-size: 0.85rem;
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Row = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid var(--t-border);
  border-radius: 0.6rem;
  background: var(--t-inputBg);
`;

export const PeerLine = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--t-text);
  font-weight: 600;
`;

export const Preview = styled.div`
  margin-top: 0.25rem;
  font-size: 0.78rem;
  color: var(--t-textFaint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Meta = styled.div`
  margin-top: 0.4rem;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.7rem;
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
`;

export const Pill = styled.span<{ $tone?: "warn" | "ghost" }>`
  padding: 0.15rem 0.45rem;
  border-radius: 0.35rem;
  background: ${({ $tone }) =>
    $tone === "warn" ? `rgba(${rgb.pink}, 0.12)` : "rgba(255,255,255,0.04)"};
  border: 1px solid
    ${({ $tone }) => ($tone === "warn" ? `rgba(${rgb.pink}, 0.3)` : "var(--t-border)")};
  color: ${({ $tone }) => ($tone === "warn" ? colors.pink : "var(--t-textFaint)")};
`;

export const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  align-items: flex-end;
`;

export const ActionBtn = styled.button<{ $variant: "primary" | "danger" }>`
  appearance: none;
  border: 1px solid
    ${({ $variant }) =>
      $variant === "danger" ? `rgba(${rgb.pink}, 0.4)` : `rgba(${rgb.cyan}, 0.4)`};
  background: ${({ $variant }) =>
    $variant === "danger" ? `rgba(${rgb.pink}, 0.08)` : `rgba(${rgb.cyan}, 0.08)`};
  color: ${({ $variant }) => ($variant === "danger" ? colors.pink : colors.cyan)};
  padding: 0.35rem 0.65rem;
  border-radius: 0.4rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  &:hover:not(:disabled) {
    background: ${({ $variant }) =>
      $variant === "danger" ? `rgba(${rgb.pink}, 0.16)` : `rgba(${rgb.cyan}, 0.16)`};
  }
`;
