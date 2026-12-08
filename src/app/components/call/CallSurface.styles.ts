// CallSurface's styles — moved out of CallSurface.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Wrap = styled.div<{ $layout: "full" | "strip" }>`
  overflow: hidden;
  position: relative;
  display: flex;

  ${p => p.$layout === "full"
    ? `flex: 1; min-height: 0;`
    : `flex: 0 0 24rem; min-height: 14rem;`}

  --lk-bg: var(--t-bg);
  --lk-fg: var(--t-text);
`;

export const SharedPad = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
`;

export const StatusPad = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  font-size: 0.8125rem;
  color: var(--t-textMuted);
  text-align: center;
`;

export const ErrorPad = styled(StatusPad)`
  color: #f87171;
`;
