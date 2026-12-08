// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../../theme";

export const Page = styled.div`
  min-height: 100vh;
  background: var(--t-bg);
  color: var(--t-text);
  padding: 2rem;
`;

export const Header = styled.h1`
  font-size: 1.5rem;
  margin: 0 0 1.5rem;
`;

export const Table = styled.table`
  width: 100%;
  max-width: 1100px;
  border-collapse: separate;
  border-spacing: 0;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  border-radius: 8px;
  overflow: hidden;
`;

export const Th = styled.th`
  text-align: left;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--t-textMuted);
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--t-border);
`;

export const Tr = styled.tr`
  cursor: pointer;
  transition: background 120ms;
  &:hover {
    background: rgba(${rgb.pink}, 0.08);
  }
`;

export const Td = styled.td`
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--t-border);
`;

export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: var(--t-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
`;

export const ModalBody = styled.div`
  width: min(720px, 92vw);
  max-height: 84vh;
  overflow-y: auto;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  border-radius: 10px;
  padding: 1.75rem 2rem;
  pre, code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  h1, h2, h3 {
    margin-top: 1.25rem;
    margin-bottom: 0.5rem;
  }
`;

export const CloseBtn = styled.button`
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-text);
  padding: 0.4rem 0.85rem;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 1rem;
`;
