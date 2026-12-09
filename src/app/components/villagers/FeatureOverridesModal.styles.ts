// FeatureOverridesModal's styles — moved out of FeatureOverridesModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Stack = styled.div`
  display: grid;
  gap: 10px;
`;
export const SiteLine = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: ${colors.gold};
`;
export const Note = styled.p`
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--t-textFaint);
`;
export const Group = styled.div`
  display: grid;
  gap: 6px;
`;
export const GroupHead = styled.div`
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  margin-top: 4px;
`;
export const ErrText = styled.div`
  font-size: 0.78rem;
  color: rgba(${rgb.red}, 0.9);
`;
