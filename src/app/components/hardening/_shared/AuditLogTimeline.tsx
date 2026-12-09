"use client";

// AuditLogTimeline — generic chronological-feed component for any
// HardeningControlModal. The consumer passes `endpoint` (which must
// return `{ rows: TimelineRow[] }`) and an optional kind→label map for
// pretty-printing.

import { useCallback, useEffect, useMemo, useState } from "react";
import { Wrap, Row, Ts, Body, Label, Meta, Detail, Filters, FilterBtn, Empty, ErrorText } from "./AuditLogTimeline.styles";

export type TimelineRow = {
  id: string;
  ts: string;
  kind: string;
  label: string;
  detail: string | null;
  ip: string | null;
  by: string | null;
  outcome: string;
};

function fmtTs(iso: string): string {
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
}

function tone(outcome: string): "ok" | "warn" | "neutral" {
  if (outcome === "warn") return "warn"; // explicit warn (e.g. killswitch engaged, withdrawal released)
  if (/fail|reject|ban|spike|attempt/i.test(outcome)) return "warn";
  if (outcome === "ok") return "ok";
  return "neutral";
}

export type AuditLogTimelineProps = {
  endpoint: string;
  /** Filter controls: a list of `kind` values to expose as toggles. */
  kinds?: string[];
};

export default function AuditLogTimeline({ endpoint, kinds }: AuditLogTimelineProps) {
  const [rows, setRows] = useState<TimelineRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeKind, setActiveKind] = useState<string | "all">("all");

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(endpoint, {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`); setRows([]);
        return;
      }
      const data = await res.json();
      setRows(data.rows ?? []);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [endpoint]);

  useEffect(() => { refresh(); }, [refresh]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    return activeKind === "all" ? rows : rows.filter(r => r.kind === activeKind);
  }, [rows, activeKind]);

  return (
    <div>
      {kinds && kinds.length > 0 && (
        <Filters>
          <FilterBtn type="button" $active={activeKind === "all"} onClick={() => setActiveKind("all")}>All</FilterBtn>
          {kinds.map(k => (
            <FilterBtn
              key={k}
              type="button"
              $active={activeKind === k}
              onClick={() => setActiveKind(k)}
            >{k}</FilterBtn>
          ))}
        </Filters>
      )}
      {error && <ErrorText>audit-log: {error}</ErrorText>}
      <Wrap>
        {rows === null && <Empty>Loading…</Empty>}
        {rows && filtered.length === 0 && <Empty>No events recorded yet.</Empty>}
        {filtered.map(r => {
          const t = tone(r.outcome);
          return (
            <Row key={r.id} $tone={t}>
              <Ts>{fmtTs(r.ts)}</Ts>
              <Body>
                <Label $tone={t}>{r.label}</Label>
                <Meta>
                  {r.kind} · {r.outcome}
                  {r.ip ? ` · ${r.ip}` : ""}
                  {r.by ? ` · by ${r.by}` : ""}
                </Meta>
                {r.detail && <Detail>{r.detail}</Detail>}
              </Body>
            </Row>
          );
        })}
      </Wrap>
    </div>
  );
}
