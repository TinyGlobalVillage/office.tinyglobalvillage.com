"use client";
// Governance → Duplicates — one piece drawn from its real CSS (what styled-components would emit, read by
// utils/scripts/governance/dedup_extract.mjs), night and day side by side. It is live: hover it, focus it, press it.
import { useId, useMemo, type CSSProperties } from "react";
import styled from "styled-components";
import { harnessTokensToCssVars } from "@tgv/module-dashboard/styles/harnessTokens";
import { dark, light, t, type ThemeTokens } from "@/app/theme";
import type { Piece } from "./duplicatesShared";

const officeVars = (tokens: ThemeTokens) => Object.fromEntries(Object.entries(tokens).map(([k, v]) => [`--t-${k}`, v]));
/** Each frame carries its own theme: Office's tokens and the dashboard's, so a piece reads the same vars it reads on its screen. */
const MODES = [
  { key: "night", label: "Night", tokens: dark as ThemeTokens, vars: { ...officeVars(dark), ...harnessTokensToCssVars({ mode: "dark" }) } },
  { key: "day", label: "Day", tokens: light as ThemeTokens, vars: { ...officeVars(light), ...harnessTokensToCssVars({ mode: "light" }) } },
] as const;

const Pair = styled.div`display: grid; grid-template-columns: 1fr 1fr; gap: 6px;`;
/* transform + contain: a piece that is `position: fixed` on its screen stays inside its frame here */
const Frame = styled.div`
  position: relative; transform: translateZ(0); contain: layout paint; overflow: hidden; min-height: 76px; padding: 16px 10px 12px;
  display: grid; place-items: center; border-radius: 8px; border: 1px solid ${t("border")}; font-size: 13px; line-height: 1.3;
`;
const Mode = styled.span`position: absolute; top: 3px; left: 7px; font-size: 9px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.45; pointer-events: none;`;
const Caption = styled.figcaption`margin-top: 4px; font-size: 11.5px; opacity: 0.7; overflow-wrap: anywhere; code { opacity: 0.75; }`;
const Figure = styled.figure`margin: 0; min-width: 0;`;

export default function DupSpecimen({ piece, icon, caption }: { piece: Piece; icon: boolean; caption?: React.ReactNode }) {
  const cls = `dd-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const css = useMemo(() => piece.css.split(".dd-x").join(`.${cls}`), [piece.css, cls]);
  const draw = () => {
    switch (piece.tag) {
      case "input": return <input className={cls} placeholder={piece.name} aria-label={piece.name} />;
      case "textarea": return <textarea className={cls} placeholder={piece.name} aria-label={piece.name} rows={2} />;
      case "select": return <select className={cls} aria-label={piece.name}><option>{piece.name}</option></select>;
      case "a": return <a className={cls} href="#" onClick={(e) => e.preventDefault()}>{piece.name}</a>;
      default: return <button type="button" className={cls} aria-label={icon ? piece.name : undefined}>{icon ? "+" : piece.name}</button>;
    }
  };
  return (
    <Figure>
      <style>{css}</style>
      <Pair>
        {MODES.map((m) => (
          <Frame
            key={m.key} data-harness-theme={m.key === "day" ? "light" : "dark"}
            style={{ ...m.vars, ...piece.scope?.night, ...(m.key === "day" ? piece.scope?.day : null), background: m.tokens.bg, color: m.tokens.text, colorScheme: m.key === "day" ? "light" : "dark" } as CSSProperties}
          >
            <Mode>{m.label}</Mode>
            {draw()}
          </Frame>
        ))}
      </Pair>
      {caption && <Caption>{caption}</Caption>}
    </Figure>
  );
}
