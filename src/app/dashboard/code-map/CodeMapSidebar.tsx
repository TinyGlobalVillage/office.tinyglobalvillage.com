"use client";
// Code Map — the side menu: start, kinds (grouped the way people look for things), places, open lanes.
import { useState } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { PanelSidebar, PanelSidebarItem, PanelSidebarLabel } from "@/app/styled";
import { KIND_GROUPS, type Facets, type View } from "./codeMapShared";

const Side = styled(PanelSidebar)`
  width: 232px; flex-shrink: 0; gap: 2px; padding: 12px 10px 24px;
  @media (max-width: 860px) { width: 100%; max-height: 46vh; border-right: none; border-bottom: 1px solid var(--t-border); }
`;
const Group = styled(PanelSidebarLabel)`margin-top: 14px;`;
const Item = styled(PanelSidebarItem)`
  width: 100%; justify-content: space-between; font-family: inherit; font-size: 13px;
  span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
const Count = styled.span`font-size: 11px; opacity: 0.55; font-variant-numeric: tabular-nums; flex-shrink: 0;`;
const More = styled.button`
  all: unset; cursor: pointer; font-size: 11px; padding: 4px 12px; color: var(--t-textFaint);
  &:hover { color: var(--t-text); }
`;

const APPS_SHOWN = 7;

export default function CodeMapSidebar({ facets, view, toDecide, onPick }: { facets: Facets | null; view: View; toDecide: number; onPick: (patch: Partial<View> | null) => void }) {
  const router = useRouter();
  // Its own room (rules, Log, lanes). Inside the dashboard's page modal the dashboard swaps tiles, so title and link stay right.
  const openGovernance = () => {
    if (window.parent !== window) window.parent.location.assign("/dashboard?tile=governance");
    else router.push("/dashboard/governance");
  };
  const [allApps, setAllApps] = useState(false);
  const counts = new Map((facets?.kinds ?? []).map((k) => [k.kind, k.count]));
  const apps = facets?.apps ?? [];
  const shownApps = allApps ? apps : apps.filter((a, i) => i < APPS_SHOWN || a.app === view.app);
  const lanes = (facets?.lanes ?? []).filter((l) => l.entries > 0 || view.lane === l.lane);
  const atStart = !(view.q || view.kind || view.app || view.lane);

  return (
    <Side as="nav" aria-label="Code map menu">
      <Item type="button" $accent="cyan" $active={atStart} onClick={() => onPick(null)}><span>Start</span></Item>
      <Item type="button" $accent="gold" onClick={openGovernance}>
        <span>Governance</span><Count>{toDecide.toLocaleString()}</Count>
      </Item>

      {KIND_GROUPS.map((g) => {
        const kinds = g.kinds.filter((k) => counts.has(k.kind) || view.kind === k.kind);
        if (!kinds.length) return null;
        return (
          <div key={g.title} style={{ display: "contents" }}>
            <Group>{g.title}</Group>
            {kinds.map((k) => (
              <Item key={k.kind} type="button" $accent={g.glow} $active={view.kind === k.kind} onClick={() => onPick({ kind: view.kind === k.kind ? "" : k.kind })}>
                <span>{k.label}</span><Count>{(counts.get(k.kind) ?? 0).toLocaleString()}</Count>
              </Item>
            ))}
          </div>
        );
      })}

      {!!lanes.length && <Group>Being changed now</Group>}
      {lanes.map((l) => (
        <Item key={l.lane} type="button" $accent="violet" $active={view.lane === l.lane} onClick={() => onPick({ lane: view.lane === l.lane ? "" : l.lane })}>
          <span>{l.lane}</span><Count>{l.entries.toLocaleString()}</Count>
        </Item>
      ))}

      {!!apps.length && <Group>Apps &amp; packages</Group>}
      {shownApps.map((a) => (
        <Item key={a.app} type="button" $accent="cyan" $active={view.app === a.app} onClick={() => onPick({ app: view.app === a.app ? "" : a.app })}>
          <span>{a.app}</span><Count>{a.count.toLocaleString()}</Count>
        </Item>
      ))}
      {apps.length > APPS_SHOWN && (
        <More type="button" onClick={() => setAllApps((v) => !v)}>{allApps ? "Show fewer" : `Show all ${apps.length}`}</More>
      )}
    </Side>
  );
}
