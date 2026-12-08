// ShiftWorkerModal's styles — moved out of ShiftWorkerModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const FooterRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.85rem 1.5rem;
  border-top: 1px solid var(--t-border);
  background: rgba(${rgb.gold}, 0.03);
`;

export const Btn = styled.button<{ $variant: "primary" | "ghost" }>`
  padding: 0.55rem 1rem;
  font-size: 0.8125rem;
  font-weight: 600;
  border-radius: 0.5rem;
  cursor: pointer;
  background: ${(p) => (p.$variant === "primary" ? `rgba(${rgb.gold}, 0.2)` : "transparent")};
  border: 1px solid ${(p) => (p.$variant === "primary" ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)")};
  color: ${(p) => (p.$variant === "primary" ? colors.gold : "var(--t-textBase)")};
  &:hover { filter: brightness(1.12); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const UserList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const UserRow = styled.li<{ $active: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.55rem 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.18)` : "rgba(255,255,255,0.02)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)")};
  color: var(--t-textBase);
  font-weight: ${(p) => (p.$active ? 700 : 500)};

  &:hover { background: rgba(${rgb.gold}, 0.12); }
`;

export const UnassignRow = styled(UserRow)`
  font-style: italic;
  color: var(--t-textGhost);
`;

export const CurrentLine = styled.div`
  margin: -0.25rem 0 1rem;
  font-size: 0.8125rem;
  color: var(--t-textGhost);
`;
