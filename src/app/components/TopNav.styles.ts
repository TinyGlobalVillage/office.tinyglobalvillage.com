// TopNav's styles — moved out of TopNav.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

// Opens on a face click — its own chunk, with ChatSettingsModal behind it (stack-efficiency P2).
// The one call-to-action in the middle of the bar: staff sign a person up (SignUpModal).
export const SignUpBtn = styled.button`
  all: unset; cursor: pointer; white-space: nowrap; padding: 0.4rem 1.1rem; border-radius: 999px;
  font-size: 0.78rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
  color: ${colors.cyan}; background: rgba(${rgb.cyan}, 0.12); border: 1px solid rgba(${rgb.cyan}, 0.55);
  box-shadow: 0 0 14px rgba(${rgb.cyan}, 0.25); transition: background 0.15s, box-shadow 0.15s;
  &:hover { background: rgba(${rgb.cyan}, 0.22); box-shadow: 0 0 20px rgba(${rgb.cyan}, 0.45); }
  &:focus-visible { outline: 2px solid ${colors.cyan}; outline-offset: 2px; }
`;

/* Balloon-menu header: the link-picker gear, and the picker itself (Gio 2026-11-25). */
export const PickRow = styled.button<{ $on: boolean }>`
  all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; gap: 0.6rem;
  width: 100%; padding: 0.4rem 1rem; font-size: 0.85rem;
  color: ${(p) => (p.$on ? "var(--t-text)" : "var(--t-textMuted)")};
  &:hover { background: rgba(${rgb.pink}, 0.08); }
  &:focus-visible { outline: 2px solid ${colors.pink}; outline-offset: -2px; }
`;
export const SitesRow = styled.div`
  padding: 0.3rem 0.375rem 0.2rem;
  /* Match the dashboard bar's switcher trigger: menu-button shape, full width. */
  & > * { width: 100%; }
  & button[aria-haspopup="listbox"] { width: 100%; height: 2rem; padding-top: 0; padding-bottom: 0; border-radius: 0.5rem; }
`;
export const PickBox = styled.span<{ $on: boolean }>`
  flex: none; width: 0.9rem; height: 0.9rem; border-radius: 0.25rem; display: grid; place-items: center;
  font-size: 0.65rem; line-height: 1;
  border: 1px solid rgba(${rgb.pink}, ${(p) => (p.$on ? 0.9 : 0.4)});
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.25)` : "transparent")};
  color: ${colors.pink};
`;

// The office BalloonSVG that used to live here IS the canon TgvBalloon as of
// 2026-07-19 — same artwork, now with a neon-tinted basket + ropes and the
// idle wiggle. TgvNav's default mark is that component, so Office stopped
// passing a `balloon` override rather than keeping a second copy in drift.
// (public/favicon.svg still carries its own inline copy — static asset.)

/* ── Styled (office-local bar-end widgets) ─────────────────────── */

export const NAV_BTN_HEIGHT = "2rem";

export const ArrowBtn = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s;
  background: rgba(${rgb.pink}, 0.06);
  border: 1px solid rgba(${rgb.pink}, 0.22);
  color: ${colors.pink};

  &:hover {
    background: rgba(${rgb.pink}, 0.18);
  }

  &:disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }
`;

export const DesktopOnly = styled.span`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  @media (max-width: 560px) { display: none; }
`;

export const ChipBtn = styled.button<{ $accent: string; $isMe?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${NAV_BTN_HEIGHT};
  height: ${NAV_BTN_HEIGHT};
  padding: 0;
  border-radius: 50%;
  border: none;
  background: none;
  cursor: pointer;
  transition: all 0.15s;
  outline: 2px solid ${(p) => (p.$isMe ? `${p.$accent}66` : "transparent")};
`;

export const PresenceDot = styled.span<{ $online?: boolean }>`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  border: 1px solid var(--t-bg);
  background: ${(p) => (p.$online ? colors.green : "#374151")};
  box-shadow: ${(p) => (p.$online ? `0 0 4px ${colors.green}` : "none")};
`;

export const PingBadge = styled.span<{ $accent: string }>`
  position: absolute;
  top: -0.375rem;
  right: -0.375rem;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.5rem;
  font-weight: 700;
  background: ${(p) => p.$accent};
  color: var(--t-bg);
  box-shadow: 0 0 6px ${(p) => p.$accent};
`;

export const OverflowBtn = styled.button<{ $open?: boolean }>`
  height: ${NAV_BTN_HEIGHT};
  padding: 0 0.625rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.3125rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.25)` : `rgba(${rgb.pink}, 0.08)`)};
  border: 1px solid rgba(${rgb.pink}, 0.4);
  color: ${colors.pink};

  &:hover {
    background: rgba(${rgb.pink}, 0.22);
  }
`;

export const OverflowMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border-radius: 0.75rem;
  padding: 0.5rem;
  z-index: 200;
  min-width: 160px;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.pink}, 0.2);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);

  [data-theme="light"] & {
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
  }
`;

export const OverflowItem = styled.button<{ $accent: string; $isMe?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  text-align: left;
  width: 100%;
  border: none;
  cursor: pointer;
  background: ${(p) => (p.$isMe ? `rgba(${hexToRgb(p.$accent)}, 0.1)` : "transparent")};

  &:hover {
    background: rgba(${(p) => hexToRgb(p.$accent)}, 0.12);
  }
`;

export const OverflowName = styled.span<{ $accent: string }>`
  font-size: 0.6875rem;
  font-weight: 600;
  color: ${(p) => p.$accent};
`;

export const SignOutBtn = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  height: ${NAV_BTN_HEIGHT};
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.15s;
  color: rgba(${rgb.pink}, 0.6);
  border: 1px solid rgba(${rgb.pink}, 0.2);
  background: transparent;

  &:hover {
    color: ${colors.pink};
    background: rgba(${rgb.pink}, 0.1);
  }
`;

export function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r},${g},${b}`;
}
