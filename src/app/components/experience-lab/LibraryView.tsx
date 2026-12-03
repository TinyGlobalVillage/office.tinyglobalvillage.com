"use client";
// P1 — the library browser. Read-only: every library of the Experience
// Design Framework, one entry card each (id, summary, and whatever else the
// entry carries — beats, traits, ideal uses, focal order…).
import { useMemo } from "react";
import styled from "styled-components";
import { EXPERIENCE_LIBRARIES, type LibraryEntry } from "@tgv/module-page-editor/editor/experience/index";
import { Input, Label } from "@/app/styled";
import { rgb, t, colors } from "@/app/theme";
import { Card, H2, Hint, Split, Stack, Tag } from "./labUi";

const Nav = styled.nav`display: grid; gap: 2px; align-content: start;`;
const NavBtn = styled.button<{ $on: boolean }>`
  text-align: left; padding: 7px 10px; border-radius: 8px; border: none; cursor: pointer; font-size: 13px;
  color: ${(p) => (p.$on ? colors.violet : t("text"))}; font-weight: ${(p) => (p.$on ? 700 : 500)};
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.14)` : "transparent")};
  display: flex; justify-content: space-between; gap: 8px;
  &:hover { background: rgba(${rgb.violet}, 0.08); }
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: -2px; }
`;
const Count = styled.span`font-size: 11px; color: ${t("textFaint")};`;
const Grid = styled.div`display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));`;
const Name = styled.h3`margin: 0; font-size: 14px; font-weight: 800;`;
const Dl = styled.dl`margin: 0; display: grid; gap: 6px; font-size: 12.5px; line-height: 1.45;`;
const Dt = styled.dt`font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${t("textFaint")};`;
const Dd = styled.dd`margin: 0; color: ${t("textMuted")};`;

const FIELD_LABEL: Record<string, string> = {
  beats: "Beats", idealFor: "Ideal for", traits: "Traits", character: "Character", focalOrder: "The eye goes to",
  responsive: "On smaller screens", purpose: "Purpose", driver: "Driven by", examples: "Examples", conveys: "Conveys",
  goodFor: "Good for", watchOut: "Watch out", bestFor: "Best for", when: "Choose it when", question: "The question",
  teaches: "Teaches", level: "Level", rank: "Simplicity rank", editorPreset: "In the page editor", mustPass: "Must pass",
};
const HIDDEN = new Set(["id", "name", "summary", "spec", "uses"]);

function show(key: string, value: unknown): string | null {
  if (value == null || value === "") return null;
  if (key === "beats" && Array.isArray(value)) return value.join(" → ");
  if (key === "focalOrder" && Array.isArray(value)) return `${value[0]}, then ${value[1]}`;
  if (key === "mustPass") return value ? "Yes: a failure here is fixed whatever the total." : null;
  if (key === "editorPreset") return `Plays today as “${String(value)}”.`;
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
      .join(" · ");
  }
  return String(value);
}

function EntryCard({ entry }: { entry: LibraryEntry }) {
  const rows = Object.entries(entry as Record<string, unknown>)
    .filter(([k]) => !HIDDEN.has(k))
    .map(([k, v]) => [FIELD_LABEL[k] ?? k, show(k, v)] as const)
    .filter((r): r is readonly [string, string] => r[1] !== null);
  return (
    <Card>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Tag>{entry.id}</Tag>
        <Name>{entry.name}</Name>
      </div>
      <Hint style={{ color: "inherit", opacity: 0.85 }}>{entry.summary}</Hint>
      {rows.length > 0 && (
        <Dl>
          {rows.map(([label, value]) => (
            <div key={label}><Dt>{label}</Dt><Dd>{value}</Dd></div>
          ))}
        </Dl>
      )}
    </Card>
  );
}

export default function LibraryView({ lib, q, onNav }: { lib: string; q: string; onNav: (patch: { lib?: string; q?: string }) => void }) {
  const active = EXPERIENCE_LIBRARIES.find((l) => l.key === lib) ?? EXPERIENCE_LIBRARIES[2];
  const needle = q.trim().toLowerCase();
  const hits = useMemo(() => {
    if (!needle) return null;
    return EXPERIENCE_LIBRARIES.flatMap((l) =>
      l.entries.filter((e) => JSON.stringify(e).toLowerCase().includes(needle)).map((e) => ({ lib: l.name, entry: e })),
    );
  }, [needle]);

  return (
    <Split>
      <Nav aria-label="Libraries">
        <Input
          $accent="violet" value={q} onChange={(e) => onNav({ q: e.target.value })} aria-label="Search every library"
          placeholder="Search every library" style={{ padding: "0.55rem 0.8rem", fontSize: "0.8rem", marginBottom: 8 }}
        />
        {EXPERIENCE_LIBRARIES.map((l) => (
          <NavBtn key={l.key} type="button" $on={!needle && l.key === active.key} aria-current={!needle && l.key === active.key} onClick={() => onNav({ lib: l.key, q: "" })}>
            <span>{l.name}</span>
            <Count>{l.entries.length}</Count>
          </NavBtn>
        ))}
      </Nav>
      <Stack>
        {hits ? (
          <>
            <H2>{hits.length} {hits.length === 1 ? "entry" : "entries"} for “{q.trim()}”</H2>
            {hits.length === 0 && <Hint>No entry mentions that. Try a single word, such as “depth” or “scroll”.</Hint>}
            <Grid>
              {hits.map((h) => (
                <div key={`${h.lib}:${h.entry.id}`} style={{ display: "grid", gap: 4 }}>
                  <Label>{h.lib}</Label>
                  <EntryCard entry={h.entry} />
                </div>
              ))}
            </Grid>
          </>
        ) : (
          <>
            <div>
              <H2>{active.name} <Tag style={{ marginLeft: 6 }}>Module {String(active.module).padStart(2, "0")}</Tag></H2>
              <Hint style={{ marginTop: 4 }}>{active.blurb}</Hint>
            </div>
            <Grid>{active.entries.map((e) => <EntryCard key={e.id} entry={e} />)}</Grid>
          </>
        )}
      </Stack>
    </Split>
  );
}
