// R3FPreviewModal's styles — moved out of R3FPreviewModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  z-index: 99999;
  display: grid;
  place-items: center;
  padding: 4vh 4vw;
`;

export const Frame = styled.div`
  position: relative;
  width: min(92vw, 1100px);
  height: min(88vh, 800px);
  background: rgba(6, 8, 12, 1);
  border: 1px solid rgba(255, 78, 203, 0.32);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.9), 0 0 32px rgba(255, 78, 203, 0.12);
  display: flex;
  flex-direction: column;
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(0, 0, 0, 0.4);
  flex: 0 0 auto;
`;

export const HeaderTitle = styled.div`
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
`;

export const BackBtn = styled.button`
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.85);
  padding: 4px 10px;
  height: 28px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.35);
  }
`;

export const Stage = styled.div`
  flex: 1 1 auto;
  position: relative;
  overflow: hidden;
  /* Container query lets r3f children using cqi units (e.g. PortalShell) size against the modal viewport, not the page. */
  container-type: inline-size;
`;
