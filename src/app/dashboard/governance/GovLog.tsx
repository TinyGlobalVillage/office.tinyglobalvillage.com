"use client";
// Governance — the Log: every lane's record, what the checks flagged, what is proposed as law, and deploy holds.
import { useState } from "react";
import DdmSelect from "@tgv/module-component-library/components/ui/DdmSelect";
import { PillButton } from "@/app/styled";
import { Item, Row } from "@/app/components/PanelCard.styles";
import { PanelBar, PanelFilter, PanelList, PanelMeta, PanelNote } from "@/app/components/PanelPage";
import GovForm from "./GovForm";
import GovLogEntry, { sectionField } from "./GovLogEntry";
import { GROUPS, groupOf, postGov, TYPE, type Entry, type EntryType, type Log, type Section, type View } from "./governanceShared";

const PAGE = 60;
const DAYS = [{ key: "", label: "Any time" }, { key: "1", label: "Last day" }, { key: "7", label: "Last week" }, { key: "30", label: "Last month" }];

export default function GovLog({ log, view, lanes, sections, onView, onChanged }: {
  log: Log; view: View; lanes: string[]; sections: Section[]; onView: (patch: Partial<View>) => void; onChanged: () => Promise<void>;
}) {
  const [form, setForm] = useState<"propose" | "hold" | null>(null);
  const [shown, setShown] = useState(PAGE);
  const inFilter = (e: Entry) =>
    (!view.type || e.type === view.type) && (!view.lane || e.lane === view.lane || e.assignee === view.lane)
    && (!view.days || Date.now() - new Date(e.at).getTime() < Number(view.days) * 86_400_000);
  const filtered = log.entries.filter(inFilter);
  const group = GROUPS.find((g) => g.key === view.group);
  const rows = view.id ? log.entries.filter((e) => e.id === view.id) : group ? filtered.filter((e) => groupOf(e) === group.key) : filtered;
  const laneNames = [...new Set(log.entries.flatMap((e) => [e.lane, e.assignee]).filter((l): l is string => !!l))].sort();
  const pick = (patch: Partial<View>) => { setShown(PAGE); onView({ id: "", ...patch }); };
  const close = async () => { setForm(null); await onChanged(); };

  return (
    <>
      <Row role="group" aria-label="Which entries">
        {GROUPS.map((g) => (
          <PillButton key={g.key} type="button" $color={g.glow} $active={!view.id && view.group === g.key} aria-pressed={!view.id && view.group === g.key} onClick={() => pick({ group: g.key })}>
            {g.label} {filtered.filter((e) => groupOf(e) === g.key).length}
          </PillButton>
        ))}
        <PillButton type="button" $color="pink" $active={!view.id && view.group === "all"} aria-pressed={!view.id && view.group === "all"} onClick={() => pick({ group: "all" })}>All {filtered.length}</PillButton>
      </Row>
      <PanelBar>
        <DdmSelect ariaLabel="Type" value={view.type} onChange={(type) => pick({ type })} options={[{ key: "", label: "Every type" }, ...(Object.keys(TYPE) as EntryType[]).map((k) => ({ key: k, label: TYPE[k] }))]} />
        <DdmSelect ariaLabel="Lane" value={view.lane} onChange={(lane) => pick({ lane })} options={[{ key: "", label: "Every lane" }, ...laneNames.map((l) => ({ key: l, label: l }))]} />
        <DdmSelect ariaLabel="When" value={view.days} onChange={(days) => pick({ days })} options={DAYS} />
        {view.id && <PanelFilter type="button" aria-label="Show every entry" onClick={() => pick({})}>entry {view.id}</PanelFilter>}
        <PanelMeta>{rows.length} {rows.length === 1 ? "entry" : "entries"}</PanelMeta>
        {log.canDecide && !form && (
          <>
            <PillButton type="button" $color="gold" onClick={() => setForm("propose")}>Propose a law</PillButton>
            <PillButton type="button" $color="red" onClick={() => setForm("hold")}>Hold a deploy</PillButton>
          </>
        )}
      </PanelBar>
      {form === "propose" && <ProposeLaw sections={sections} onDone={close} onCancel={() => setForm(null)} />}
      {form === "hold" && (
        <Item><div style={{ gridColumn: "1 / -1" }}>
          <strong>Hold a deploy</strong>
          <GovForm
            color="red" submit="Hold" onCancel={() => setForm(null)}
            fields={[
              { key: "scope", label: "What to hold", kind: "pick", value: "*", options: [{ key: "*", label: "Every deploy" }, ...log.sites.map((s) => ({ key: s, label: s, group: "Sites" })), ...lanes.map((l) => ({ key: `lane:${l}`, label: l, group: "Lanes" }))] },
              { key: "text", label: "Why (the lane reads this)", kind: "area", max: 600 },
            ]}
            onSubmit={async (v) => { await postGov({ do: "hold", ...v }); pick({ group: "decide", type: "", lane: "" }); await close(); }}
          />
        </div></Item>
      )}
      <PanelList>{rows.slice(0, shown).map((e) => <GovLogEntry key={e.id} entry={e} ctx={{ lanes, sections }} canDecide={log.canDecide} onChanged={onChanged} />)}</PanelList>
      {!rows.length && <PanelNote>{view.group === "decide" && !view.id ? "Nothing is waiting for a decision." : "Nothing here."}</PanelNote>}
      {rows.length > shown && <PanelBar><PillButton type="button" $color="cyan" onClick={() => setShown((n) => n + PAGE)}>Show more</PillButton></PanelBar>}
    </>
  );
}

export function ProposeLaw({ sections, onDone, onCancel }: { sections: Section[]; onDone: () => Promise<void>; onCancel: () => void }) {
  return (
    <Item><div style={{ gridColumn: "1 / -1" }}>
      <strong>Propose a law</strong>
      <GovForm
        submit="Add to the Log" onCancel={onCancel}
        fields={[{ key: "title", label: "The rule, in a few words", required: true, max: 300 }, { key: "text", label: "What it means for a lane", kind: "area", max: 8000, rows: 4 }, sectionField(sections)]}
        onSubmit={async (v) => { await postGov({ do: "propose", ...v }); await onDone(); }}
      />
    </div></Item>
  );
}
