// CallSurface's styles — moved out of CallSurface.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Wrap = styled.div<{ $layout: "full" | "strip" }>`
  overflow: hidden;
  position: relative;
  display: flex;

  ${p => p.$layout === "full"
    ? `flex: 1; min-height: 0;`
    : `flex: 0 0 12rem; min-height: 4.5rem;`}

  --lk-bg: var(--t-bg);
  --lk-fg: var(--t-text);

  /* LiveKit's stock control bar picks icon+label vs icon-only off the WINDOW
     width (760px media query), not this pane — inside a drawer the labels
     overflow and clip (mic/camera pushed out of view). Make the pane a size
     container: wrapping is the floor so every control stays reachable at any
     width, and under 36rem the labels drop to icon-only. Each label is a text
     node beside the button's svg, so zeroing font-size hides it without
     touching icon geometry — except StartAudio (autoplay unlock), which is
     text-ONLY and would turn into an empty pill. */
  container-type: inline-size;

  .lk-control-bar {
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 0.25rem;
  }

  @container (max-width: 36rem) {
    .lk-control-bar .lk-button:not(.lk-start-audio-button) {
      font-size: 0;
      gap: 0;
    }
  }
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
