// StorageMeteringPanel's styles — moved out of StorageMeteringPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { glowRgba, t } from "../../theme";

export const Shell = styled.section`
  /* No margin of its own: it sits in a ControlRow now, which owns the spacing. */
  margin: 0;
  width: 100%;
  border: 1px solid ${glowRgba("pink", 0.25)};
  border-radius: 14px;
  background: ${glowRgba("pink", 0.04)};
  overflow: hidden;
`;

export const HeadBtn = styled.button`
  appearance: none;
  border: none;
  background: transparent;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  /* CONTROL_H — the shared height for this row. The Config button next to it matches. */
  min-height: 44px;
  padding: 0 1rem;
  cursor: pointer;
  white-space: nowrap;
  color: ${t("text")};
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.04em;

  &:hover {
    background: ${glowRgba("pink", 0.07)};
  }
`;

export const Body = styled.div`
  padding: 0 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

export const TableWrap = styled.div`
  overflow-x: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;

  th {
    text-align: left;
    font-weight: 600;
    color: ${t("textMuted")};
    padding: 0.35rem 0.6rem;
    border-bottom: 1px solid ${t("borderStrong")};
    white-space: nowrap;
  }
  td {
    padding: 0.4rem 0.6rem;
    border-bottom: 1px solid ${t("border")};
    white-space: nowrap;
    color: ${t("text")};
  }
  td.num,
  th.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
`;

export const SiteLabel = styled.span`
  font-weight: 600;
  color: ${t("text")};
`;

export const SubLabel = styled.span`
  color: ${t("textFaint")};
  font-size: 0.72rem;
  margin-left: 0.4rem;
`;

export const TotalsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  font-size: 0.75rem;
  color: ${t("textMuted")};

  b {
    color: ${t("text")};
    font-variant-numeric: tabular-nums;
  }
`;

export const SectionTitle = styled.div`
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${t("textMuted")};
`;

export const StatusLine = styled.div`
  padding: 0.75rem 0;
  font-size: 0.8rem;
  color: ${t("textMuted")};
`;
