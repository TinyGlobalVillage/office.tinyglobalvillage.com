// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled Components ─────────────────────────────────────────── */

export const EditorFrame = styled.div`
  position: fixed;
  display: flex;
  flex-direction: column;
  top: var(--nav-offset, 68px);
  left: 0;
  right: 0;
  bottom: var(--editor-dock-h, 0px);
  background: rgba(4, 6, 10, 1);
  transition: bottom 0.1s;

  [data-theme="light"] & {
    background: var(--t-bg);
  }
`;

export const EditorRow = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

/* Sidebar */

export const SidebarWrap = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
  width: 240px;
  border-right: 1px solid var(--t-border);
  background: rgba(6, 8, 12, 1);

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const SidebarHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.75rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const SidebarLabel = styled.label`
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--t-textGhost);
  font-weight: 700;
`;

export const ProjectSelect = styled.select`
  width: 100%;
  font-size: 0.75rem;
  padding: 0.375rem 0.625rem;
  border-radius: 0.5rem;
  outline: none;
  font-family: monospace;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.25);
  color: ${colors.pink};

  option {
    background: #0a0c12;
  }

  [data-theme="light"] & option {
    background: var(--t-surface);
  }
`;

export const BuildBtn = styled.button`
  width: 100%;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.375rem 0;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.green}, 0.1);
  border: 1px solid rgba(${rgb.green}, 0.3);
  color: #00dc64;

  [data-theme="light"] & {
    background: rgba(${rgb.green}, 0.08);
  }
`;

export const SandboxBtn = styled.button`
  width: 100%;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.375rem 0;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: rgba(${rgb.pink}, 0.1);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: ${colors.pink};
`;

export const TreeScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem 0;
  scrollbar-width: thin;
`;

/* Tree item */

export const TreeItemBtn = styled.button<{ $depth: number; $selected: boolean; $isDir: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0.5rem;
  padding-left: ${(p) => 8 + p.$depth * 14}px;
  text-align: left;
  transition: background 0.1s;
  border-radius: 0.25rem;
  font-size: 12px;
  cursor: pointer;
  border: none;
  background: ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.15)` : "transparent")};
  color: ${(p) => (p.$selected ? colors.cyan : p.$isDir ? "var(--t-textMuted)" : "var(--t-textFaint)")};

  &:hover {
    background: ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.15)` : "var(--t-inputBg)")};
  }
`;

export const TreeIcon = styled.span<{ $isDir: boolean }>`
  flex-shrink: 0;
  font-family: monospace;
  font-size: 11px;
  color: ${(p) => (p.$isDir ? colors.gold : "var(--t-textGhost)")};
`;

export const TreeName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TreeSize = styled.span`
  margin-left: auto;
  font-size: 9px;
  color: var(--t-textGhost);
  flex-shrink: 0;
`;

/* Editor area */

export const EditorArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const TabBar = styled.div`
  display: flex;
  align-items: center;
  overflow-x: auto;
  flex-shrink: 0;
  min-height: 36px;
  border-bottom: 1px solid var(--t-border);
  background: rgba(4, 6, 10, 1);
  scrollbar-width: thin;

  [data-theme="light"] & {
    background: var(--t-bg);
  }
`;

export const Tab = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.1s;
  font-size: 12px;
  background: ${(p) => (p.$active ? "var(--t-inputBg)" : "transparent")};
  border-right: 1px solid var(--t-border);
  border-bottom: ${(p) => (p.$active ? `1px solid ${colors.cyan}` : "1px solid transparent")};
  color: ${(p) => (p.$active ? "var(--t-text)" : "var(--t-textFaint)")};
`;

export const TabIcon = styled.span`
  font-family: monospace;
`;

export const TabName = styled.span`
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TabDirty = styled.span`
  color: ${colors.gold};
  font-size: 8px;
`;

export const TabClose = styled.button`
  margin-left: 0.125rem;
  font-size: 10px;
  color: var(--t-textGhost);
  background: transparent;
  border: none;
  cursor: pointer;
  line-height: 1;
  transition: color 0.1s;

  &:hover {
    color: var(--t-textMuted);
  }
`;

/* Status bar */

export const StatusBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  flex-shrink: 0;
  height: 24px;
  font-size: 10px;
  border-bottom: 1px solid var(--t-border);
  background: rgba(${rgb.cyan}, 0.06);

  [data-theme="light"] & {
    background: rgba(${rgb.cyan}, 0.04);
  }
`;

export const StatusPath = styled.span`
  color: var(--t-textGhost);
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
`;

export const StatusLang = styled.span`
  color: var(--t-textGhost);
`;

export const PrettierBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  transition: all 0.15s;
  font-size: 9px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(${rgb.gold}, 0.1);
  border: 1px solid rgba(${rgb.gold}, 0.25);
  color: rgba(${rgb.gold}, 0.7);

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    color: ${colors.gold};
  }
`;

export const SaveStatus = styled.span<{ $status: "saved" | "saving" | "unsaved" }>`
  font-weight: 700;
  color: ${(p) =>
    p.$status === "saved" ? "#00dc64" : p.$status === "saving" ? colors.gold : colors.red};
`;

/* Editor empty & loading */

export const EditorEmpty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
  color: var(--t-textGhost);
`;

export const EditorEmptyIcon = styled.span`
  font-size: 3.125rem;
`;

export const EditorEmptyLabel = styled.p`
  font-size: 0.875rem;
  font-weight: 700;
`;

export const EditorEmptyHint = styled.p`
  font-size: 0.75rem;
`;

export const EditorLoading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--t-textGhost);
  font-size: 0.875rem;
`;

/* Build panel */

export const BuildOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.8);

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.6);
  }
`;

export const BuildWrap = styled.div<{ $done: boolean; $success: boolean | null }>`
  width: 100%;
  max-width: 42rem;
  display: flex;
  flex-direction: column;
  border-radius: 1rem;
  overflow: hidden;
  max-height: 80vh;
  background: rgba(6, 8, 12, 0.99);
  border: 1px solid
    ${(p) =>
      p.$done
        ? p.$success
          ? `rgba(${rgb.green}, 0.4)`
          : `rgba(${rgb.red}, 0.4)`
        : `rgba(${rgb.gold}, 0.3)`};
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.8);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.15);
  }
`;

export const BuildHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.25rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const BuildDot = styled.span<{ $color: string; $pulse?: boolean }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: ${(p) => p.$color};
  ${(p) =>
    p.$pulse &&
    `animation: pulse 2s ease-in-out infinite;
     @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}
`;

export const BuildTitle = styled.span<{ $color: string }>`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${(p) => p.$color};
`;

export const BuildCloseBtn = styled.button`
  color: var(--t-textGhost);
  font-size: 0.75rem;
  font-weight: 700;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--t-text);
  }
`;

export const BuildLog = styled.div`
  flex: 1;
  overflow-y: auto;
  font-family: monospace;
  font-size: 11px;
  line-height: 1.625;
  padding: 1rem 1.25rem;
  scrollbar-width: thin;
`;

export const BuildLine = styled.div<{ $isErr?: boolean; $isOk?: boolean }>`
  margin-bottom: 1px;
  color: ${(p) =>
    p.$isErr ? colors.red : p.$isOk ? "#00dc64" : "rgba(200, 220, 200, 0.7)"};

  [data-theme="light"] & {
    color: ${(p) =>
      p.$isErr ? colors.red : p.$isOk ? "#00dc64" : "var(--t-textMuted)"};
  }
`;
