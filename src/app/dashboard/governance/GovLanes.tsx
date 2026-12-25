"use client";
// Governance — the lanes: who has the latest doc, and the buttons that reach one lane or all of them.
import { useState } from "react";
import styled from "styled-components";
import { PanelSidebar, PanelSidebarLabel, PillButton } from "@/app/styled";
import { askConfirm, showNotice } from "@/app/components/dialogService";
import { Row } from "@/app/components/PanelCard.styles";
import { PanelNote } from "@/app/components/PanelPage";
import { timeAgo } from "@/app/lib/timeAgo";
import { rgb, type GlowColor } from "@/app/theme";
import { isBusy, postGov, type Lane, type LaneAction } from "./governanceShared";

const Side = styled(PanelSidebar)`
  width: 292px; flex-shrink: 0; gap: 6px; padding: 12px 10px 76px;
  @media (max-width: 860px) { width: 100%; max-height: 62vh; border-right: none; border-bottom: 1px solid var(--t-border); }
`;
const Card = styled.div<{ $open: boolean }>`border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.4)` : "transparent")}; border-radius: 9px;`;
const Head = styled.button`
  all: unset; box-sizing: border-box; cursor: pointer; width: 100%; padding: 6px 8px; border-radius: 8px; display: grid; grid-template-columns: 9px minmax(0, 1fr) auto; gap: 8px; align-items: center; font-size: 13px;
  &:hover, &:focus-visible { background: var(--t-inputBg); }
  > span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
const Dot = styled.span<{ $c: GlowColor | null }>`width: 9px; height: 9px; border-radius: 50%; background: ${(p) => (p.$c ? `rgba(${rgb[p.$c]}, 0.95)` : "transparent")}; border: 1px solid ${(p) => (p.$c ? "transparent" : "var(--t-borderStrong)")};`;
const Small = styled.span`font-size: 11px; opacity: 0.6;`;
const Inside = styled.div`padding: 2px 8px 10px; display: grid; gap: 7px; font-size: 12px; p { margin: 0; overflow-wrap: anywhere; }`;

const LABEL: Record<LaneAction | "check", string> = { update: "Update", ask: "Ask", check: "Check", stop: "Stop", resume: "Resume", reboot: "Reboot" };
const GLOW: Record<LaneAction | "check", GlowColor> = { update: "gold", ask: "cyan", check: "violet", stop: "red", resume: "green", reboot: "orange" };
const DOING: Record<string, string> = { update: "updating…", ask: "asking…", check: "checking…", stop: "stopping…", resume: "resuming…", reboot: "rebooting…" };
const STATE: Record<Lane["state"], string> = { working: "working", idle: "waiting", stopped: "stopped", off: "not open" };

const doc = (l: Lane): { glow: GlowColor | null; say: string } =>
  l.state === "off" || l.state === "stopped" ? { glow: null, say: "Gets the latest doc when it opens." }
    : l.current ? { glow: "green", say: "Has the latest doc." }
      : { glow: "orange", say: l.waiting ? "The update is waiting: it gets it on its next step." : "Behind the latest doc." };
/** What can be pressed on a lane now. */
const can = (l: Lane): (LaneAction | "check")[] => [
  ...(l.state === "stopped" ? (["resume"] as const) : []),
  ...(l.state === "working" || l.state === "idle" ? (["update", ...(l.canType ? (["ask"] as const) : [])] as const) : []),
  ...(l.lane === "dispatch" ? [] : (["check"] as const)),
  ...(l.canStop ? (["stop", "reboot"] as const) : []),
];

export default function GovLanes({ lanes, canDecide, error, onChanged }: { lanes: Lane[] | null; canDecide: boolean; error: string | null; onChanged: () => Promise<void> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const list = lanes ?? [];
  const live = list.filter((l) => l.state !== "off");
  const off = list.filter((l) => l.state === "off");
  const running = live.filter((l) => l.state !== "stopped");
  const behind = running.filter((l) => !l.current).length;
  const stopped = live.length - running.length;

  const run = async (action: LaneAction | "check", lane: string) => {
    const n = action === "resume" ? stopped : running.filter((l) => l.canStop).length;
    if (lane === "all" && (action === "stop" || action === "reboot") && !(await askConfirm({
      title: action === "stop" ? "Stop every lane?" : "Reboot every lane?", intent: "danger", confirmLabel: `${LABEL[action]} ${n} ${n === 1 ? "lane" : "lanes"}`,
      message: action === "stop" ? "Each one pauses with its work saved, until you press Resume." : "Each one closes and opens again on the latest doc, then carries on where it left off.",
    }))) return;
    try {
      await postGov(action === "check" ? { do: "check", lane } : { do: "lanes", action, lanes: [lane] });
      await onChanged();
    } catch (e) {
      showNotice({ title: `Couldn’t ${LABEL[action].toLowerCase()}`, message: (e as Error).message });
    }
  };
  const button = (action: LaneAction | "check", lane: string, disabled = false) => (
    <PillButton key={action} type="button" $color={GLOW[action]} disabled={disabled} onClick={() => void run(action, lane)}>{LABEL[action]}</PillButton>
  );

  const card = (l: Lane) => {
    const d = doc(l), busy = isBusy(l), isOpen = open === l.lane;
    return (
      <Card key={l.lane} $open={isOpen}>
        <Head type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.lane)}>
          <Dot $c={d.glow} aria-hidden /><span>{l.lane}</span>
          <Small>{busy ? DOING[l.running!.action] : l.check?.open ? `${l.check.open} flags` : STATE[l.state]}</Small>
        </Head>
        {isOpen && (
          <Inside>
            <p>{d.say} {l.agent && <Small>{l.agent}, {STATE[l.state]}</Small>}</p>
            {l.ack && <p>Understood: “{l.ack.text}” <Small>{timeAgo(l.ack.at)}</Small></p>}
            {l.last && <p>{l.last.ok ? "" : "Not done: "}{l.last.text} <Small>{l.last.by}, {timeAgo(l.last.at)}</Small></p>}
            {l.check && <p>Last check: {l.check.open} open, {l.check.fixed} fixed <Small>{timeAgo(l.check.at)}</Small></p>}
            {canDecide && <Row style={{ gap: 6 }}>{can(l).map((a) => button(a, l.lane, busy))}</Row>}
          </Inside>
        )}
      </Card>
    );
  };

  return (
    <Side as="aside" aria-label="Lanes">
      <PanelSidebarLabel>Lanes</PanelSidebarLabel>
      {error ? <PanelNote role="alert">{error}</PanelNote> : !lanes ? <PanelNote>Looking at the lanes…</PanelNote> : (
        <>
          <PanelNote>{behind ? `${behind} of ${running.length} open lanes are behind the latest doc.` : `All ${running.length} open lanes have the latest doc.`}</PanelNote>
          {canDecide && (
            <Row role="group" aria-label="Every lane" style={{ gap: 6, padding: "2px 0 6px" }}>
              <Small>All:</Small>
              {button("update", "all", !running.length)}{button("ask", "all", !running.length)}
              {button("stop", "all", !running.length)}{button("reboot", "all", !running.length)}{stopped > 0 && button("resume", "all")}
            </Row>
          )}
          {live.map(card)}
          {off.length > 0 && <PillButton type="button" $color="violet" aria-expanded={showOff} onClick={() => setShowOff((v) => !v)}>{showOff ? "Hide" : "Show"} {off.length} not open</PillButton>}
          {showOff && off.map(card)}
        </>
      )}
    </Side>
  );
}
