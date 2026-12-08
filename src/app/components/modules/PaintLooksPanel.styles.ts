// PaintLooksPanel's styles — moved out of PaintLooksPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ────────────────────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
export const ErrorLine = styled.div`
  color: ${colors.red};
  font-size: 0.8rem;
`;
export const Muted = styled.div`
  color: var(--t-textFaint);
  font-size: 0.8rem;
`;
export const Hint = styled.p`
  margin: 0;
  color: var(--t-textMuted);
  font-size: 0.8rem;
  line-height: 1.5;
`;
export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;
export const SectionTitle = styled.h3`
  margin: 0.5rem 0 0;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${colors.violet};
`;
export const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) 1fr;
  gap: 1rem;
  align-items: start;
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
export const SiteList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  max-height: 70vh;
  overflow: auto;
`;
export const Search = styled.input`
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font: inherit;
  font-size: 0.8rem;
`;
export const SiteRow = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.violet}, 0.2);
  background: rgba(${rgb.violet}, 0.03);
  color: var(--t-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  strong {
    font-size: 0.82rem;
  }
  small {
    font-size: 0.68rem;
    color: var(--t-textFaint);
  }
  &[data-active="true"] {
    border-color: rgba(${rgb.violet}, 0.7);
    background: rgba(${rgb.violet}, 0.12);
  }
`;
export const Detail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
`;
export const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
export const GroupLabel = styled.div`
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;
export const ItemGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 0.6rem;
`;
export const ItemCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.6rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(${rgb.violet}, 0.25);
  background: rgba(${rgb.violet}, 0.04);
  min-width: 0;
  &[data-stale="true"] {
    border-color: rgba(${rgb.gold}, 0.6);
  }
`;
export const ChipStage = styled.div`
  display: grid;
  place-items: center;
  min-height: 4.5rem;
  border-radius: 0.45rem;
  background: var(--t-bg);
  overflow: hidden;
`;
export const ItemMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  font-size: 0.7rem;
  color: var(--t-textFaint);
  min-width: 0;
  strong {
    font-size: 0.8rem;
    color: var(--t-text);
  }
  code {
    color: rgba(${rgb.violet}, 0.9);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
export const CardActions = styled.div`
  display: flex;
  gap: 0.4rem;
`;
export const Editor = styled.div`
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) 1fr;
  gap: 1rem;
  padding: 0.85rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(${rgb.violet}, 0.35);
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
export const EditorSide = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;
export const InspectorBox = styled.div`
  min-width: 0;
  max-height: 70vh;
  overflow: auto;
`;
export const Label = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;
export const Input = styled.input`
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font: inherit;
  font-size: 0.82rem;
`;
export const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  gap: 0.6rem;
`;
export const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(${rgb.violet}, 0.25);
  font-size: 0.75rem;
  color: var(--t-textMuted);
  b {
    font-size: 1.3rem;
    color: var(--t-text);
  }
  small {
    color: var(--t-textFaint);
  }
`;
export const Feed = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;
export const FeedRow = styled.li`
  display: grid;
  grid-template-columns: 11rem 12rem minmax(0, 1fr) auto;
  gap: 0.6rem;
  align-items: baseline;
  padding: 0.45rem 0.6rem;
  border-radius: 0.45rem;
  background: rgba(${rgb.violet}, 0.04);
  font-size: 0.75rem;
  color: var(--t-textMuted);
  time {
    color: var(--t-textFaint);
  }
  strong {
    color: var(--t-text);
  }
  code {
    color: rgba(${rgb.violet}, 0.9);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
