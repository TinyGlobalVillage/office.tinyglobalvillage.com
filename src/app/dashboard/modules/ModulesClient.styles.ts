// ModulesClient's styles — moved out of ModulesClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled (Villagers tile canon, violet accent) ─────────────────── */

export const PageMain = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 0 0.25rem 4rem;
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;

  @media (min-width: 768px) {
    padding: 0 1rem 4rem;
  }
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.25rem 0 1rem;
`;

export const TitleWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: ${colors.violet};
  text-shadow: 0 0 10px rgba(${rgb.violet}, 0.4);

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const PageSubtitle = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 0.75rem;
`;

export const Tile = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  background: rgba(${rgb.violet}, 0.04);
  border: 1px solid rgba(${rgb.violet}, 0.3);
  border-radius: 0.625rem;
  color: var(--t-text);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.violet}, 0.1);
    border-color: rgba(${rgb.violet}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.violet}, 0.15);
  }
`;

/** The Fonts tile's mark — a typographic "Aa", not an emoji. */
export const GlyphAa = styled.span`
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.05em;
  font-weight: 700;
  line-height: 1;
  color: ${colors.violet};
`;

export const TileTop = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.04em;
`;

export const TileSub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

export const TileWrap = styled.div`
  position: relative;
  display: grid;
`;

export const TileGear = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.violet}, 0.7);
    box-shadow: 0 0 8px rgba(${rgb.violet}, 0.25);
  }
`;

export const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.5rem;
  cursor: pointer;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  font-size: 0.8rem;
  font-weight: 700;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.violet}, 0.16);
    border-color: rgba(${rgb.violet}, 0.6);
  }
`;
