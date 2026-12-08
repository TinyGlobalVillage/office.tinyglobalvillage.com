"use client";
// Code Map — the start pane: the size of the map, then one card per group of kinds to step into.
import styled from "styled-components";
import { colors, rgb, t, type GlowColor } from "@/app/theme";
import { KIND_GROUPS, type Facets, type View } from "./codeMapShared";

const Tiles = styled.div`display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; @media (max-width: 720px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }`;
const Tile = styled.div<{ $c: GlowColor }>`
  padding: 12px 14px; border-radius: 12px; border: 1px solid ${t("border")}; background: ${t("inputBg")};
  b { display: block; font-size: 24px; font-weight: 800; line-height: 1.1; color: ${(p) => colors[p.$c]}; font-variant-numeric: tabular-nums; }
  span { font-size: 12px; opacity: 0.65; }
`;
const Cards = styled.div`display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px;`;
const Card = styled.section<{ $c: GlowColor }>`
  padding: 14px; border-radius: 12px; border: 1px solid ${t("border")}; border-top: 3px solid ${(p) => colors[p.$c]};
  background: ${t("inputBg")}; display: grid; gap: 8px; align-content: start;
  h3 { margin: 0; font-size: 14px; font-weight: 800; color: ${(p) => colors[p.$c]}; }
  p { margin: 0; font-size: 12px; opacity: 0.65; }
`;
const Pick = styled.button<{ $c: GlowColor }>`
  all: unset; box-sizing: border-box; cursor: pointer; display: flex; justify-content: space-between; gap: 8px; width: 100%;
  padding: 7px 10px; border-radius: 8px; font-size: 13px; border: 1px solid ${t("border")};
  span { opacity: 0.55; font-size: 12px; font-variant-numeric: tabular-nums; }
  &:hover, &:focus-visible { border-color: rgba(${(p) => rgb[p.$c]}, 0.5); background: rgba(${(p) => rgb[p.$c]}, 0.08); }
`;
const Hint = styled.p`margin: 0; font-size: 13px; opacity: 0.7; max-width: 62ch;`;

export default function CodeMapOverview({ facets, onPick }: { facets: Facets; onPick: (patch: Partial<View>) => void }) {
  const counts = new Map(facets.kinds.map((k) => [k.kind, k.count]));
  const lanes = facets.lanes.filter((l) => l.entries > 0).length;
  const updated = (facets.meta.updated_at ?? "").replace("T", " ").slice(0, 16);
  return (
    <>
      <Hint>Type a word above to find where something lives, or step in by what it is. Rebuilt after every commit; last read {updated || "—"}.</Hint>
      <Tiles>
        <Tile $c="cyan"><b>{Number(facets.meta.symbols ?? 0).toLocaleString()}</b><span>things mapped</span></Tile>
        <Tile $c="pink"><b>{facets.apps.length}</b><span>apps &amp; packages</span></Tile>
        <Tile $c="violet"><b>{lanes}</b><span>lanes changing code now</span></Tile>
        <Tile $c="gold"><b>{facets.described.toLocaleString()}</b><span>described in our words</span></Tile>
      </Tiles>
      <Cards>
        {KIND_GROUPS.map((g) => {
          const kinds = g.kinds.filter((k) => counts.has(k.kind));
          if (!kinds.length) return null;
          return (
            <Card key={g.title} $c={g.glow}>
              <h3>{g.title}</h3>
              <p>{g.blurb}</p>
              {kinds.map((k) => (
                <Pick key={k.kind} type="button" $c={g.glow} onClick={() => onPick({ kind: k.kind })}>
                  {k.label}<span>{(counts.get(k.kind) ?? 0).toLocaleString()}</span>
                </Pick>
              ))}
            </Card>
          );
        })}
      </Cards>
    </>
  );
}
