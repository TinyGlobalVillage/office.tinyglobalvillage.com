// ModuleStorefrontPanel's styles — moved out of ModuleStorefrontPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled (Modules violet canon — Template Gallery tile idiom) ────────── */

export const DeskBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 0.85rem;
`;

export const DeskBlurb = styled.div`
  flex: 1 1 14rem;
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--t-textFaint);

  strong {
    color: ${colors.violet};
    font-weight: 700;
  }
`;

export const FunnelsButton = styled.button`
  flex: none;
  padding: 0.42rem 0.85rem;
  border-radius: 0.45rem;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  color: ${colors.violet};
  background: rgba(${rgb.violet}, 0.09);
  border: 1px solid rgba(${rgb.violet}, 0.45);
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.violet}, 0.16);
    border-color: rgba(${rgb.violet}, 0.75);
    box-shadow: 0 0 14px rgba(${rgb.violet}, 0.18);
  }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 0.75rem;
`;

export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.85rem;
  background: rgba(${rgb.violet}, 0.04);
  border: 1px solid rgba(${rgb.violet}, 0.3);
  border-radius: 0.625rem;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.violet}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.violet}, 0.15);
  }
`;

export const CardTitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

export const CardTitle = styled.div`
  flex: 1;
  font-size: 0.9rem;
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const StatusChip = styled.span<{ $live: boolean }>`
  flex: none;
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  padding: 0.1rem 0.35rem;
  border-radius: 0.25rem;
  color: ${({ $live }) => ($live ? colors.cyan : "var(--t-textFaint)")};
  background: ${({ $live }) =>
    $live ? `rgba(${rgb.cyan}, 0.12)` : "var(--t-inputBg)"};
  border: 1px solid
    ${({ $live }) => ($live ? `rgba(${rgb.cyan}, 0.45)` : "var(--t-border)")};
`;

export const Thumb = styled.a<{ $busy: boolean }>`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 0.4rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  opacity: ${({ $busy }) => ($busy ? 0.45 : 1)};
  transition: opacity 0.15s, border-color 0.15s;

  &:hover {
    border-color: rgba(${rgb.violet}, 0.6);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }
`;

export const NoThumb = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 0.7rem;
  color: var(--t-textFaint);
`;

export const CardMeta = styled.div`
  font-size: 0.65rem;
  color: var(--t-textFaint);
  letter-spacing: 0.03em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  code {
    color: rgba(${rgb.violet}, 0.9);
  }
`;

export const CardDesc = styled.div`
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--t-textFaint);
`;

export const CardActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.9rem;
`;

export const ActionLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${colors.violet};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

export const PillWrap = styled.div<{ $busy: boolean }>`
  margin-top: 0.25rem;
  pointer-events: ${({ $busy }) => ($busy ? "none" : "auto")};
  opacity: ${({ $busy }) => ($busy ? 0.55 : 1)};
`;

export const Note = styled.div`
  padding: 1rem;
  border-radius: 0.6rem;
  font-size: 0.85rem;
  color: var(--t-textMuted);
  background: var(--t-inputBg);
  border: 1px dashed var(--t-border);
`;

export const FootNote = styled.div`
  margin-top: 1rem;
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--t-textFaint);
`;

export const ErrorBox = styled.div`
  margin-bottom: 0.75rem;
  padding: 0.6rem 0.8rem;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  color: rgb(248, 113, 113);
  border: 1px solid rgba(248, 113, 113, 0.35);
  background: rgba(248, 113, 113, 0.07);
`;
