"use client";

import { useEffect, useState } from "react";
import { showNotice } from "../dialogService";
import { Wrap, Row, Title, Subtle, Toggle, TestBtn } from "./AutomationsTab.styles";

interface Automation {
  id: string;
  title: string;
  category: string;
  enabled: boolean;
  schedule?: string;
  threshold?: number;
  thresholdUsd?: number;
  leadDays?: number;
  maxAttempts?: number;
  recipients: string[];
  readMeId?: string;
  trigger?: string;
  lastRun?: string | null;
  lastFired?: string | null;
}

export default function AutomationsTab() {
  const [items, setItems] = useState<Automation[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = async () => {
    const r = await fetch("/api/automations/config").then((x) => x.json());
    setItems(r.automations ?? []);
  };

  useEffect(() => {
    refresh();
  }, []);

  const toggle = async (a: Automation) => {
    setBusy(a.id);
    await fetch("/api/automations/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: a.id, patch: { enabled: !a.enabled } }),
    });
    await refresh();
    setBusy(null);
  };

  const test = async (a: Automation) => {
    setBusy(a.id);
    const r = await fetch("/api/automations/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: a.id, dryRun: true }),
    }).then((x) => x.json());
    setBusy(null);
    void showNotice({
      title: "Test fired",
      message: `Test fired for ${a.id}: ${JSON.stringify(r, null, 2)}`,
      intent: "primary",
    });
  };

  const detail = (a: Automation) => {
    if (a.threshold !== undefined) return `threshold ${a.threshold}`;
    if (a.thresholdUsd !== undefined) return `$${a.thresholdUsd}`;
    if (a.leadDays !== undefined) return `${a.leadDays}d lead`;
    if (a.maxAttempts !== undefined) return `max ${a.maxAttempts} attempts`;
    return "—";
  };

  return (
    <Wrap>
      {items.map((a) => (
        <Row key={a.id}>
          <Title>
            <strong>{a.title}</strong>
            <Subtle>
              {a.category} · {a.schedule ?? "event-driven"} · {detail(a)} ·{" "}
              {a.recipients.length} recipient{a.recipients.length === 1 ? "" : "s"}
            </Subtle>
          </Title>
          <TestBtn onClick={() => test(a)} disabled={busy === a.id}>
            Test
          </TestBtn>
          <Toggle
            $on={a.enabled}
            disabled={busy === a.id}
            onClick={() => toggle(a)}
            aria-label={`Toggle ${a.title}`}
          />
        </Row>
      ))}
      {items.length === 0 && <Subtle>No automations configured.</Subtle>}
    </Wrap>
  );
}
