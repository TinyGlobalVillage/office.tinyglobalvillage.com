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

export const BackLink = styled(Link)`
  color: rgba(${rgb.cyan}, 0.85);
  text-decoration: none;
  font-size: 0.85rem;
  &:hover { color: ${colors.cyan}; }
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

export const ResetBtn = styled.button`
  background: rgba(${rgb.red}, 0.12);
  border: 1px solid rgba(${rgb.red}, 0.5);
  color: ${colors.red};
  padding: 0.3rem 0.7rem;
  border-radius: 0.35rem;
  font-size: 0.78rem;
  cursor: pointer;
  &:hover { background: rgba(${rgb.red}, 0.2); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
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

export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`;

export const ModalCard = styled.div`
  background: linear-gradient(180deg, rgba(20,15,35,0.98), rgba(8,6,16,0.98));
  border: 1px solid rgba(${rgb.red}, 0.45);
  border-radius: 0.7rem;
  padding: 1.5rem;
  max-width: 32rem;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

export const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.15rem;
  color: ${colors.red};
`;

export const ModalBody = styled.div`
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.875rem;
  line-height: 1.45;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Input = styled.input`
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #ededed;
  padding: 0.5rem 0.65rem;
  border-radius: 0.35rem;
  font-size: 0.85rem;
  font-family: var(--font-geist-mono), monospace;
  &:focus { outline: none; border-color: rgba(${rgb.red}, 0.55); }
`;

export const ModalRow = styled.div`
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
`;

export const CancelBtn = styled.button`
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: rgba(255, 255, 255, 0.78);
  padding: 0.45rem 0.85rem;
  border-radius: 0.35rem;
  cursor: pointer;
  font-size: 0.8rem;
`;

export const ConfirmBtn = styled.button`
  background: rgba(${rgb.red}, 0.2);
  border: 1px solid ${colors.red};
  color: ${colors.red};
  padding: 0.45rem 0.85rem;
  border-radius: 0.35rem;
  cursor: pointer;
  font-size: 0.8rem;
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
