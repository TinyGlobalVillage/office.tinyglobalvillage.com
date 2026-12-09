// VillagersClient's styles — moved out of VillagersClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled ────────────────────────────────────────────────────── */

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
  color: ${colors.gold};
  text-shadow: 0 0 10px rgba(${rgb.gold}, 0.4);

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

export const EditControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
`;

export const EditBtn = styled.button<{ $active?: boolean }>`
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 0.4rem 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.45);
  background: ${(p) =>
    p.$active ? `rgba(${rgb.gold}, 0.16)` : `rgba(${rgb.gold}, 0.04)`};
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.gold}, 0.7);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.2);
  }
`;

export const GhostBtn = styled.button`
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.4rem 0.7rem;
  border-radius: 0.5rem;
  cursor: pointer;
  color: var(--t-textFaint);
  border: 1px solid var(--t-border, rgba(255, 255, 255, 0.15));
  background: transparent;
  transition: all 0.15s;

  &:hover {
    color: var(--t-text);
    border-color: rgba(${rgb.gold}, 0.4);
  }
`;

export const EditHint = styled.p`
  margin: 0 0 1.25rem;
  font-size: 0.75rem;
  color: ${colors.gold};
  opacity: 0.85;
  line-height: 1.45;
`;

export const Grid = styled.div<{ $edit?: boolean }>`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 0.75rem;
  ${(p) =>
    p.$edit &&
    css`
      min-height: 4rem;
      border: 1px dashed rgba(${rgb.gold}, 0.18);
      border-radius: 0.75rem;
      padding: 0.5rem;
    `}
`;

export const Section = styled.section`
  margin-bottom: 1.75rem;
`;

export const SectionTitle = styled.h2`
  margin: 0 0 0.75rem;
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${colors.gold};
  opacity: 0.85;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: linear-gradient(
      to right,
      rgba(${rgb.gold}, 0.3),
      rgba(${rgb.gold}, 0)
    );
  }
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.75rem;

  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: linear-gradient(
      to right,
      rgba(${rgb.gold}, 0.3),
      rgba(${rgb.gold}, 0)
    );
  }
`;

export const TitleInput = styled.input`
  background: rgba(${rgb.gold}, 0.06);
  border: 1px dashed rgba(${rgb.gold}, 0.4);
  border-radius: 0.375rem;
  color: ${colors.gold};
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.3rem 0.55rem;
  min-width: 14rem;
  max-width: 26rem;

  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.75);
    box-shadow: 0 0 8px rgba(${rgb.gold}, 0.2);
  }
`;

export const Tile = styled.button<{ $edit?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  background: rgba(${rgb.gold}, 0.04);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.625rem;
  color: var(--t-text);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.gold}, 0.1);
    border-color: rgba(${rgb.gold}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.gold}, 0.15);
  }

  ${(p) =>
    p.$edit &&
    css`
      /* In edit mode the cell owns the pointer (for drag); the button is inert. */
      pointer-events: none;
      cursor: grab;
    `}
`;

export const TileTop = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: ${colors.gold};
  letter-spacing: 0.04em;
`;

export const TileSub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

export const TileCell = styled.div<{ $edit?: boolean; $dragging?: boolean }>`
  position: relative;
  display: grid;

  ${(p) =>
    p.$edit &&
    css`
      cursor: grab;
      border-radius: 0.7rem;
      outline: 1px dashed rgba(${rgb.gold}, 0.4);
      outline-offset: 3px;

      &:active {
        cursor: grabbing;
      }
    `}

  ${(p) =>
    p.$dragging &&
    css`
      opacity: 0.4;
    `}
`;

export const TileGear = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
  background: rgba(${rgb.gold}, 0.08);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  color: ${colors.gold};
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.gold}, 0.7);
    box-shadow: 0 0 8px rgba(${rgb.gold}, 0.25);
  }
`;
