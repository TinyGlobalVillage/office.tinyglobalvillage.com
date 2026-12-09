"use client";

// SipKillswitchSection — admin panic-button for the SIP trunk.
// telephony-security Item 5 (2026-05-02). Renders inside SystemToolsModal,
// which is already admin-gated. Hits POST/GET /api/frontdesk/admin/sip-killswitch.
//
// Engaged state: voice OFFLINE (Sofia profiles stopped, UFW denies SIP
// ports). Restored state: voice ONLINE (profiles up, Telnyx allowlisted).
// `gatewayRegistered` reflects whether the Telnyx trunk currently shows
// REGED — useful as a smoke-test indicator after restore.

import { useCallback, useEffect, useState } from "react";
import { askConfirm } from "../dialogService";
import { Wrap, Row, Pill, Btn, ErrorText, HelpText } from "./SipKillswitchSection.styles";

type State = {
  engaged: boolean | null;
  gatewayRegistered: boolean | null;
  raw: string | null;
  busy: boolean;
  error: string | null;
};

export default function SipKillswitchSection() {
  const [state, setState] = useState<State>({
    engaged: null,
    gatewayRegistered: null,
    raw: null,
    busy: false,
    error: null,
  });

  const refresh = useCallback(async () => {
    setState(s => ({ ...s, busy: true, error: null }));
    try {
      const res = await fetch("/api/frontdesk/admin/sip-killswitch", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setState(s => ({ ...s, busy: false, error: body.error ?? `HTTP ${res.status}` }));
        return;
      }
      const data = await res.json();
      setState({
        engaged: !!data.engaged,
        gatewayRegistered: !!data.gatewayRegistered,
        raw: data.raw ?? null,
        busy: false,
        error: null,
      });
    } catch (err) {
      setState(s => ({ ...s, busy: false, error: (err as Error).message }));
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const act = useCallback(async (action: "engage" | "restore") => {
    const verb = action === "engage" ? "ENGAGE the SIP killswitch (voice goes OFFLINE)" : "RESTORE SIP (voice goes back online)";
    if (!(await askConfirm({
      title: "SIP killswitch",
      message: `${verb}?`,
      detail: "This affects all Front Desk calls.",
      confirmLabel: action === "engage" ? "Engage" : "Restore",
    }))) return;
    setState(s => ({ ...s, busy: true, error: null }));
    try {
      const res = await fetch("/api/frontdesk/admin/sip-killswitch", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setState(s => ({ ...s, busy: false, error: body.error ?? `HTTP ${res.status}` }));
        return;
      }
      // Refresh state after a brief settle.
      setTimeout(() => refresh(), 1500);
    } catch (err) {
      setState(s => ({ ...s, busy: false, error: (err as Error).message }));
    }
  }, [refresh]);

  const engaged = state.engaged;
  const reged = state.gatewayRegistered;

  return (
    <Wrap>
      <Row>
        {engaged === null ? <Pill $tone="muted">Loading…</Pill>
          : engaged ? <Pill $tone="danger">SIP Killswitch ENGAGED</Pill>
                    : <Pill $tone="ok">SIP Active</Pill>}
        {reged === null ? null
          : reged ? <Pill $tone="ok">Telnyx REGED</Pill>
                  : <Pill $tone="danger">Telnyx UNREGISTERED</Pill>}
      </Row>
      <Row>
        <Btn
          $variant="danger"
          type="button"
          onClick={() => act("engage")}
          disabled={state.busy || engaged === true}
        >
          🔒 Engage Killswitch
        </Btn>
        <Btn
          $variant="primary"
          type="button"
          onClick={() => act("restore")}
          disabled={state.busy || engaged === false}
        >
          🔓 Restore SIP
        </Btn>
        <Btn
          $variant="primary"
          type="button"
          onClick={refresh}
          disabled={state.busy}
        >
          ↻ Refresh
        </Btn>
      </Row>
      {state.error && <ErrorText>Error: {state.error}</ErrorText>}
      <HelpText>
        Engage = stop both Sofia profiles + UFW deny everything (immediate).
        Restore = re-enable Telnyx allowlist + restart profiles. Use Engage
        if you see a SIP scanner attack in the logs or unexpected billing.
      </HelpText>
    </Wrap>
  );
}
