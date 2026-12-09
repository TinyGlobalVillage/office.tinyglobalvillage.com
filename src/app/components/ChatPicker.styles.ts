// ChatPicker's styles — moved out of ChatPicker.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
`;

export const Panel = styled.div`
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  width: 340px;
  height: 380px;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 12px 34px rgba(0,0,0,0.46);
  overflow: hidden;
  z-index: 301;
`;

export const Tabs = styled.div`
  display: flex;
  gap: 0.25rem;
  padding: 0.4rem;
  background: var(--t-inputBg);
  border-bottom: 1px solid var(--t-border);
  flex-shrink: 0;
`;

export const TabBtn = styled.button<{ $active?: boolean }>`
  flex: 1;
  padding: 0.3rem 0.5rem;
  border: none;
  border-radius: 6px;
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.green : "var(--t-textMuted)")};
  font-size: 0.6875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s;

  &:hover { background: rgba(${rgb.green}, 0.1); color: ${colors.green}; }
`;

export const SearchRow = styled.div`
  padding: 0.4rem;
  border-bottom: 1px solid var(--t-border);
  flex-shrink: 0;
`;

export const SearchInput = styled.input`
  width: 100%;
  padding: 0.35rem 0.55rem;
  font-size: 0.75rem;
  border-radius: 6px;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  color: var(--t-text);
  outline: none;

  &:focus { border-color: rgba(${rgb.green}, 0.5); }
`;

export const Scroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.4rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(${rgb.green}, 0.4) transparent;

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(${rgb.green}, 0.4); border-radius: 3px; }
`;

export const EmojiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 0.2rem;
`;

export const EmojiBtn = styled.button`
  aspect-ratio: 1;
  border: none;
  background: transparent;
  border-radius: 6px;
  font-size: 1.15rem;
  cursor: pointer;
  line-height: 1;
  transition: background 0.1s;

  &:hover { background: rgba(${rgb.green}, 0.14); }
`;

export const GifGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.3rem;
`;

export const GifCell = styled.button`
  position: relative;
  width: 100%;
  height: 100px;
  border: 1px solid var(--t-border);
  border-radius: 6px;
  overflow: hidden;
  background: var(--t-inputBg);
  cursor: pointer;
  padding: 0;
  transition: border-color 0.12s, transform 0.12s;

  &:hover {
    border-color: rgba(${rgb.green}, 0.6);
    transform: translateY(-1px);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

export const EndSentinel = styled.div`
  padding: 0.75rem 0;
  text-align: center;
  font-size: 0.625rem;
  color: var(--t-textGhost);
`;
