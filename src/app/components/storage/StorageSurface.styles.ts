// StorageSurface's styles — moved out of StorageSurface.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled Components ─────────────────────────────────────────── */

export const PageMain = styled.main<{ $embedded?: boolean }>`
  display: flex;
  flex-direction: column;
  min-height: ${(p) => (p.$embedded ? "auto" : "100vh")};
  padding: ${(p) => (p.$embedded ? "0 1rem 2rem" : "7rem 1rem 4rem")};
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;
  gap: 1.5rem;
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

export const PageSubtitle = styled.p`
  font-size: 0.75rem;
  color: var(--t-textGhost);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const CdnPath = styled.span`
  font-family: monospace;
  color: var(--t-textMuted);
`;

export const TitleWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

export const PageTitle = styled.h1`
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: ${colors.pink};
  text-shadow: 0 0 10px rgba(${rgb.pink}, 0.35);

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const ConfigBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
  /* CONTROL_H — matches StorageMeteringPanel's header, so the row reads as one band. */
  min-height: 44px;
  padding: 0 1rem;
  border-radius: 14px;
  color: ${colors.pink};
  background: rgba(${rgb.pink}, 0.1);
  border: 1px solid rgba(${rgb.pink}, 0.4);
  transition: box-shadow 0.15s;

  &:hover {
    box-shadow: 0 0 14px rgba(${rgb.pink}, 0.4);
  }
`;

/* ── Upload zone ───────────────────────────────────────────────── */

export const UploadWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

// Two control rows, each centred with its items spaced around: metering + config, then bucket + destination.
// One row at every width, on purpose: these are two controls that belong side by side, and a phone
// stacking them pushed the file grid off the fold. They shrink instead — nowrap plus min-width:0 all
// the way down, so the flex children are allowed to give up space rather than overflow.
export const ControlRow = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 0.75rem;
  flex-wrap: nowrap;
  width: 100%;

  @media (max-width: 640px) {
    gap: 0.5rem;
  }
`;
export const ControlCell = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;

  @media (max-width: 640px) {
    gap: 0.35rem;
    font-size: 0.8rem;
  }
`;
export const DestLabel = styled.span`
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.7;
  white-space: nowrap;

  /* The pills say "RCS disk" and "Cloud" — on a phone that is label enough. */
  @media (max-width: 640px) {
    display: none;
  }
`;
export const StoreBadge = styled.span<{ $cloud: boolean }>`
  display: inline-block;
  border-radius: 999px;
  padding: 1px 8px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ $cloud }) => ($cloud ? "#7dd3fc" : "#fcd34d")};
  border: 1px solid ${({ $cloud }) => ($cloud ? "rgba(125,211,252,0.4)" : "rgba(252,211,77,0.4)")};
  background: ${({ $cloud }) => ($cloud ? "rgba(125,211,252,0.10)" : "rgba(252,211,77,0.10)")};
`;

export const DropZone = styled.div<{ $dragging: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border-radius: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 160px;
  border: 2px dashed ${(p) => (p.$dragging ? colors.pink : `rgba(${rgb.pink}, 0.25)`)};
  background: ${(p) => (p.$dragging ? `rgba(${rgb.pink}, 0.07)` : "var(--t-inputBg)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$dragging ? `rgba(${rgb.pink}, 0.05)` : "var(--t-surface)")};
  }
`;

export const DropIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
`;

export const Spinner = styled.span`
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 2px solid rgba(${rgb.pink}, 0.25);
  border-top-color: ${colors.pink};
  border-radius: 50%;
  animation: storage-spin 0.85s linear infinite;

  @keyframes storage-spin {
    to { transform: rotate(360deg); }
  }
`;

export const DropLabel = styled.p`
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--t-textMuted);
`;

export const DropHint = styled.p`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const UploadingName = styled.p`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 20rem;
`;

export const UploadedBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.25);

  [data-theme="light"] & {
    background: rgba(${rgb.green}, 0.05);
  }
`;

export const UploadedLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: #00dc64;
  flex-shrink: 0;
`;

export const UploadedUrl = styled.span`
  font-family: monospace;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
`;

export const CopyBtn = styled.button<{ $copied: boolean }>`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$copied ? `rgba(${rgb.green}, 0.25)` : `rgba(${rgb.pink}, 0.1)`)};
  border: 1px solid ${(p) => (p.$copied ? `rgba(${rgb.green}, 0.4)` : `rgba(${rgb.pink}, 0.4)`)};
  color: ${(p) => (p.$copied ? "#00dc64" : colors.pink)};
  box-shadow: ${(p) => (p.$copied ? `0 0 10px rgba(${rgb.green}, 0.35)` : `0 0 10px rgba(${rgb.pink}, 0.25)`)};

  &:hover {
    box-shadow: ${(p) => (p.$copied ? `0 0 14px rgba(${rgb.green}, 0.5)` : `0 0 14px rgba(${rgb.pink}, 0.45)`)};
  }
`;

/* ── File card ─────────────────────────────────────────────────── */

export const CardWrap = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 0.75rem;
  overflow: hidden;
  transition: all 0.15s;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const CardPreview = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120px;
  background: rgba(0, 0, 0, 0.3);

  [data-theme="light"] & {
    background: var(--t-inputBg);
  }
`;

export const CardImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const CardVideo = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const CardIconBig = styled.span`
  font-size: 2.5rem;
`;

export const CardInfo = styled.div`
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const CardName = styled.p`
  font-size: 0.75rem;
  font-family: monospace;
  color: var(--t-textMuted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CardMeta = styled.p`
  font-size: 10px;
  color: var(--t-textGhost);
`;

export const CardActions = styled.div`
  padding: 0 0.75rem 0.75rem;
  display: flex;
  gap: 0.375rem;
`;

export const CardActionBtn = styled.button`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  padding: 0.3125rem 0;
  border-radius: 0.5rem;
  text-decoration: none;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.pink}, 0.1);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};
  box-shadow: 0 0 8px rgba(${rgb.pink}, 0.25);

  &:hover {
    box-shadow: 0 0 12px rgba(${rgb.pink}, 0.45);
  }
`;

export const CardCopyBtn = styled(CardActionBtn)<{ $copied: boolean }>`
  ${(p) =>
    p.$copied &&
    `
    background: rgba(${rgb.green}, 0.15);
    border-color: rgba(${rgb.green}, 0.4);
    color: #00dc64;
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.3);

    &:hover {
      box-shadow: 0 0 12px rgba(${rgb.green}, 0.45);
    }
  `}
`;

export const CardDeleteBtn = styled(CardActionBtn)<{ $confirm?: boolean }>`
  ${(p) =>
    p.$confirm &&
    `
    background: rgba(${rgb.red}, 0.2);
    border-color: rgba(${rgb.red}, 0.5);
    color: ${colors.red};
    box-shadow: 0 0 10px rgba(${rgb.red}, 0.4);

    &:hover {
      box-shadow: 0 0 14px rgba(${rgb.red}, 0.55);
    }
  `}
`;

/* ── Project dropdown ──────────────────────────────────────────── */

export const DDMContainer = styled.div`
  min-width: 0;
  flex: 1 1 auto;
  position: relative;
  width: 280px;
`;

export const DDMTrigger = styled.button<{ $open: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  transition: all 0.15s;
  text-align: left;
  cursor: pointer;
  background: ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.12)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.45)` : `rgba(${rgb.pink}, 0.3)`)};
  color: ${colors.pink};
  box-shadow: ${(p) =>
    p.$open
      ? `0 0 0 3px rgba(${rgb.pink}, 0.1), 0 0 14px rgba(${rgb.pink}, 0.35)`
      : `0 0 8px rgba(${rgb.pink}, 0.2)`};

  &:hover {
    box-shadow: ${(p) =>
      p.$open
        ? `0 0 0 3px rgba(${rgb.pink}, 0.12), 0 0 18px rgba(${rgb.pink}, 0.45)`
        : `0 0 12px rgba(${rgb.pink}, 0.35)`};
    border-color: rgba(${rgb.pink}, 0.5);
  }

  [data-theme="light"] & {
    background: ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.08)` : "var(--t-surface)")};
  }
`;

export const DDMTriggerLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
`;

export const DDMBucketLabel = styled.span`
  font-size: 10px;
  color: var(--t-textGhost);
  flex-shrink: 0;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export const DDMValue = styled.span`
  font-size: 0.875rem;
  font-weight: 700;
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DDMFileCount = styled.span`
  font-size: 10px;
  color: var(--t-textGhost);
  flex-shrink: 0;
`;

export const DDMArrow = styled.span<{ $open: boolean }>`
  flex-shrink: 0;
  font-size: 10px;
  transition: transform 0.2s;
  transform: ${(p) => (p.$open ? "rotate(180deg)" : "rotate(0deg)")};
  color: rgba(${rgb.pink}, 0.75);
`;

export const DDMPanel = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  z-index: 50;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 14px;
  max-height: 320px;
  background: rgba(8, 10, 16, 0.99);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(${rgb.pink}, 0.08),
    0 0 24px rgba(${rgb.pink}, 0.2);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15);
  }
`;

export const DDMSearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const DDMSearchIcon = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const DDMSearchInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  font-family: monospace;
  color: var(--t-text);
  border: none;

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const DDMClearBtn = styled.button`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--t-textMuted);
  }
`;

export const DDMList = styled.div`
  overflow-y: auto;
  scrollbar-width: thin;
`;

export const DDMEmpty = styled.p`
  padding: 0.75rem 1rem;
  font-size: 0.75rem;
  color: var(--t-textGhost);
  text-align: center;
`;

export const DDMItem = styled.button<{ $active: boolean }>`
  width: 100%;
  /* Grid, not flex: the count gets a column of its own, so the numbers stack in a straight line down
     the list and a long bucket name ellipsizing can never push its own total out of view. */
  display: grid;
  grid-template-columns: minmax(0, 1fr) 5.5rem 5rem auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  text-align: left;
  transition: background 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.12)` : "transparent")};
  border: none;
  border-left: 2px solid ${(p) => (p.$active ? colors.pink : "transparent")};
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textMuted)")};

  &:hover {
    background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.14)` : `rgba(${rgb.pink}, 0.06)`)};
    color: ${colors.pink};
  }
`;

export const DDMItemName = styled.span`
  font-size: 0.875rem;
  font-family: monospace;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const DDMItemRight = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  flex-shrink: 0;
  white-space: nowrap;
`;

export const DDMItemCount = styled.span`
  font-size: 10px;
  color: var(--t-textGhost);
  text-align: right;
  white-space: nowrap;
`;

export const DDMItemCheck = styled.span`
  font-size: 10px;
`;

/* ── Filter + grid ─────────────────────────────────────────────── */

export const FilterRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const FilterInput = styled.input`
  padding: 0.375rem 0.75rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-family: monospace;
  outline: none;
  transition: all 0.15s;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};
  box-shadow: 0 0 8px rgba(${rgb.pink}, 0.2);
  caret-color: ${colors.pink};

  &::placeholder {
    color: rgba(${rgb.pink}, 0.45);
  }

  &:hover {
    border-color: rgba(${rgb.pink}, 0.5);
    box-shadow: 0 0 12px rgba(${rgb.pink}, 0.3);
  }

  &:focus {
    border-color: rgba(${rgb.pink}, 0.65);
    box-shadow: 0 0 0 3px rgba(${rgb.pink}, 0.1), 0 0 14px rgba(${rgb.pink}, 0.4);
  }

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const FilterCount = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${colors.pink};
  text-shadow: 0 0 6px rgba(${rgb.pink}, 0.5);
`;

export const FileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;

  @media (min-width: 640px) { grid-template-columns: repeat(3, 1fr); }
  @media (min-width: 768px) { grid-template-columns: repeat(4, 1fr); }
  @media (min-width: 1024px) { grid-template-columns: repeat(6, 1fr); }
`;

export const SkeletonCard = styled.div`
  height: 10rem;
  border-radius: 0.75rem;
  background: var(--t-inputBg);
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 0;
  border-radius: 1rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const EmptyIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.75rem;
  line-height: 1;
`;

export const EmptyLabel = styled.p`
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--t-textGhost);
`;

export const EmptyHint = styled.p`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  margin-top: 0.25rem;
`;

export const EmptyBucket = styled.span`
  font-family: monospace;
`;

export const PaginationRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

export const PaginationBtn = styled.button`
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: 1px solid var(--t-borderStrong);
  color: var(--t-textGhost);
  background: transparent;
  cursor: pointer;
  transition: all 0.15s;

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    border-color: rgba(${rgb.cyan}, 0.4);
    color: ${colors.cyan};
  }
`;

export const PaginationLabel = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;
