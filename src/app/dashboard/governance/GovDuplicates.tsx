"use client";
// Governance → Duplicates — the de-dup workbench (Gio 2026-12-31): one look at a time, the library atom on the left, every
// surface's look-alikes on the right, drawn live in night and day, each with where it is used. A person rules; the ruling
// becomes a cleanup job in the Log, and the queue empties as the copies go. Engine: utils/scripts/governance/dedup.py.
import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import DdmSelect from "@tgv/module-component-library/components/ui/DdmSelect";
import { PillButton } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { By, Chip, Human, Item, Name, Row, Top, Where } from "@/app/components/PanelCard.styles";
import { PanelBar, PanelList, PanelMeta, PanelNote } from "@/app/components/PanelPage";
import { timeAgo } from "@/app/lib/timeAgo";
import { t } from "@/app/theme";
import DupSpecimen from "./DupSpecimen";
import GovDuplicateCard from "./GovDuplicateCard";
import { getGov, postGov, type View } from "./governanceShared";
import { EVERYWHERE, SHOW, VERDICT, type Finished, type Group, type Queue, type QueueLook } from "./duplicatesShared";

const Stage = styled.div`
  display: grid; grid-template-columns: minmax(250px, 320px) minmax(0, 1fr); gap: 14px; align-items: start;
  @media (max-width: 1100px) { grid-template-columns: minmax(0, 1fr); }
`;
const AtomSide = styled.aside`
  position: sticky; top: 0; display: grid; gap: 10px; padding: 12px; border-radius: 10px; border: 1px solid ${t("borderStrong")}; background: ${t("inputBg")};
  @media (max-width: 1100px) { position: static; }
`;
const SideTitle = styled.h2`margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.6;`;
const LookPick = styled.div`flex: 1 1 320px; min-width: 240px; max-width: 520px;`;

const inShow = (g: QueueLook, show: string) => (show === "todo" ? g.todo > 0 : show === "open" ? g.open > 0 : show === "kept" ? g.kept > 0 : true);

export default function GovDuplicates({ view, onView, onRuled }: {
  view: View; onView: (patch: Partial<View>) => void;
  /** A ruling wrote to the Log: the room reads it again. */
  onRuled: () => Promise<void>;
}) {
  // The queue remembers which family + surface it answers: a look is never read against another filter's queue.
  const [loaded, setLoaded] = useState<{ key: string; queue: Queue } | null>(null);
  const queue = loaded?.queue ?? null;
  const asked = useRef({ queue: 0, group: 0 });
  const [group, setGroup] = useState<Group | null>(null);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [error, setError] = useState<string | null>(null);
  const where = view.where === EVERYWHERE ? "" : view.where;

  const key = `${view.family}|${where}`;
  const loadQueue = useCallback(async () => {
    const mine = ++asked.current.queue;
    try {
      const next = await getGov<Queue>("duplicates", { family: view.family, ...(where ? { where } : {}) });
      if (mine !== asked.current.queue) return;      // a later ask has gone out: its answer wins
      setLoaded({ key, queue: next });
      setError(null);
    } catch (e) {
      if (mine === asked.current.queue) setError((e as Error).message);
    }
  }, [view.family, where, key]);
  useEffect(() => { void loadQueue(); }, [loadQueue]);

  // A scan runs by itself when the code map has moved on: look again until it lands.
  const scanning = !!queue?.scan.running;
  useEffect(() => {
    if (!scanning) return;
    const id = setInterval(() => { if (!document.hidden) void loadQueue(); }, 4000);
    return () => clearInterval(id);
  }, [scanning, loadQueue]);

  const looks = (loaded?.key === key ? loaded.queue.groups : []).filter((g) => inShow(g, view.show));
  const at = Math.max(0, looks.findIndex((g) => g.id === view.look));
  const look = looks[at]?.id ?? "";
  const loadGroup = useCallback(async () => {
    const mine = ++asked.current.group;
    if (!look) return setGroup(null);
    try {
      const next = await getGov<Group>("duplicates", { family: view.family, look, ...(where ? { where } : {}) });
      if (mine === asked.current.group) setGroup(next);
    } catch (e) {
      if (mine !== asked.current.group) return;
      setGroup(null);
      setError((e as Error).message);
    }
  }, [view.family, look, where]);
  useEffect(() => { void loadGroup(); }, [loadGroup, queue?.scan.at]);
  useEffect(() => {
    if (view.show !== "done") return setFinished(null);
    getGov<Finished>("duplicates", { family: view.family, done: "1" }).then(setFinished).catch((e: Error) => setError(e.message));
  }, [view.show, view.family, queue?.scan.at]);

  const changed = async () => { await Promise.all([loadQueue(), loadGroup(), onRuled()]); };
  const scan = () => postGov({ do: "dedup-scan" }).then(loadQueue).catch((e: Error) => showNotice({ title: "Couldn’t start the scan", message: e.message }));

  if (!queue) return error ? <PanelNote role="alert">{error}</PanelNote> : <PanelNote>Loading…</PanelNote>;
  const cards = (group?.cards ?? []).filter((c) => view.show === "all" || c.state === view.show);
  const icon = look.startsWith("icon.");

  return (
    <>
      <PanelBar>
        <DdmSelect ariaLabel="Atom family" value={view.family} onChange={(family) => onView({ family, look: "" })} options={queue.families.map((f) => ({ key: f.key, label: `${f.label} · ${f.todo} to rule` }))} />
        <DdmSelect
          ariaLabel="Surface" value={view.where} onChange={(w) => onView({ where: w, look: "" })}
          options={[...queue.surfaces.map((s) => ({ key: s.key, label: `${s.key} · ${s.copies}` })), { key: EVERYWHERE, label: "Every surface" }]}
        />
        <Row role="group" aria-label="Which rulings">
          {SHOW.map((s) => (
            <PillButton key={s.key} type="button" $color={s.glow} $active={view.show === s.key} aria-pressed={view.show === s.key} onClick={() => onView({ show: s.key, look: "" })}>
              {s.label}{s.key !== "all" ? ` ${queue.counts[s.key]}` : ""}
            </PillButton>
          ))}
        </Row>
        <PanelMeta role="status">
          {scanning ? "Reading the styles…" : queue.scan.error ? "The last read failed" : queue.scan.at ? `Read ${timeAgo(queue.scan.at)} · ${queue.scan.items.toLocaleString()} pieces` : "Not read yet"}
        </PanelMeta>
        {queue.canDecide && !scanning && <PillButton type="button" $color="cyan" onClick={() => void scan()}>Read again</PillButton>}
      </PanelBar>
      {error && <PanelNote role="alert">{error}</PanelNote>}

      {view.show === "done" ? (
        <Done finished={finished} onOpenLog={(id) => onView({ tab: "log", id })} />
      ) : !looks.length ? (
        <PanelNote>{queue.scan.error && queue.scan.never ? `The styles could not be read: ${queue.scan.error}` : queue.scan.never ? "The styles are being read for the first time. This takes about a minute." : view.show === "todo" ? "Nothing left to rule here." : "Nothing here."}</PanelNote>
      ) : (
        <>
          <PanelBar>
            <LookPick>
              <DdmSelect
                ariaLabel="Look" value={look} onChange={(id) => onView({ look: id })}
                options={looks.map((g) => ({ key: g.id, label: `${g.label} · ${g.copies}${g.atom ? ` → ${g.atom}` : ""}` }))}
              />
            </LookPick>
            <PillButton type="button" $color="gold" disabled={at <= 0} onClick={() => onView({ look: looks[at - 1].id })}>Previous</PillButton>
            <PillButton type="button" $color="gold" disabled={at >= looks.length - 1} onClick={() => onView({ look: looks[at + 1].id })}>Next</PillButton>
            <PanelMeta>{at + 1} of {looks.length} looks</PanelMeta>
          </PanelBar>
          {!group ? <PanelNote>Loading…</PanelNote> : (
            <Stage>
              <AtomSide aria-label="Library atom">
                <SideTitle>{group.exact ? "Library atom" : group.atoms.length ? "Nearest library atom" : "Library atom"}</SideTitle>
                {!group.atoms.length && <PanelNote>No library atom has this look yet. Promote one, or keep them.</PanelNote>}
                {group.atoms.map((a) => (
                  <div key={a.id}>
                    <Top>
                      <Name>{a.label}</Name>
                      {a.apart && a.apart.length > 0 && <Chip $c="orange">differs: {a.apart.join(", ")}</Chip>}
                    </Top>
                    {a.importPath && <Where>{a.importPath}</Where>}
                    <div style={{ marginTop: 8 }}><DupSpecimen piece={a} icon={a.look.startsWith("Icon")} /></div>
                    <Row style={{ marginTop: 8, gap: 5 }}>
                      <Chip $c="green">worn in {a.uses} {a.uses === 1 ? "file" : "files"}</Chip>
                      {a.usedIn.slice(0, 6).map((u) => <Chip key={u} $c="cyan">{u}</Chip>)}
                    </Row>
                  </div>
                ))}
              </AtomSide>
              <PanelList>
                {cards.map((c) => (
                  <GovDuplicateCard key={c.id} card={c} group={group} icon={icon} canDecide={queue.canDecide} onChanged={changed} onOpenLog={(id) => onView({ tab: "log", id })} />
                ))}
                {!cards.length && <PanelNote>Nothing here.</PanelNote>}
              </PanelList>
            </Stage>
          )}
        </>
      )}
    </>
  );
}

/** Jobs whose copies are gone: the look as it was when it was ruled, and what replaced it. */
function Done({ finished, onOpenLog }: { finished: Finished | null; onOpenLog: (id: string) => void }) {
  if (!finished) return <PanelNote>Loading…</PanelNote>;
  if (!finished.rulings.length) return <PanelNote>No cleanup has finished yet.</PanelNote>;
  return (
    <PanelList>
      {finished.rulings.map((r) => (
        <Item key={r.id}>
          <div style={{ minWidth: 0, gridColumn: "1 / -1" }}>
            <Top><Name>{r.name} · {r.surface}</Name><Chip $c="cyan">Done</Chip></Top>
            <Human>
              {VERDICT[r.verdict].done}{r.verdict !== "promote" && r.atom_label ? ` ${r.atom_label}` : ""}{r.note ? `: ${r.note}` : ""}
              <By>{r.by} · {timeAgo(r.at)} · {r.members.length} {r.members.length === 1 ? "copy" : "copies"} deleted</By>
            </Human>
            {r.css && <div style={{ marginTop: 8, maxWidth: 420 }}><DupSpecimen piece={{ id: r.id, name: r.name, path: "", line: 0, css: r.css, tag: r.tag, props: [], needs: [], scope: null }} icon={r.look.startsWith("icon.")} caption="As it was" /></div>}
            <Row style={{ marginTop: 8 }}><PillButton type="button" $color="violet" onClick={() => onOpenLog(r.logId)}>Open in Log</PillButton></Row>
          </div>
        </Item>
      ))}
    </PanelList>
  );
}
