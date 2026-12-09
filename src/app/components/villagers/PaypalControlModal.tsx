"use client";

// PaypalControlModal — the operator console for the @tgv/module-paypal faucet (Villagers → PayPal
// Faucet tile). Toggle the global killswitch, enable/disable a tenant's PayPal, and set each
// tenant's public credentials (client-id / hosted-button-id / merchant email). Writes the shared
// config via /api/admin/paypal/config (requireAdmin + audited); each host reads the same file.
//
// PayPal money never touches TGV (it goes straight to the tenant's own PayPal) — so this is plain
// operator config, not a security/hardening surface. Plain modal shell (like MemberWalletModal).

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { Sub, Stack, GlobalRow, RowTitle, KillBtn, Card, CardHead, Mono, ToggleBtn, Fields, Field, FLabel, FInput, SaveBtn, AddRow, Note, Dim, ErrText, OkText } from "./PaypalControlModal.styles";

type TenantConfig = {
  enabled: boolean;
  label?: string;
  clientId?: string;
  hostedButtonId?: string;
  merchantEmail?: string;
};
type Config = { globalKillswitch: boolean; perTenant: Record<string, TenantConfig> };
type Msg = { kind: "ok" | "err"; text: string } | null;

const CRED_FIELDS: Array<{ key: keyof TenantConfig; label: string; placeholder: string }> = [
  { key: "label", label: "Label", placeholder: "resonantweaver.com" },
  { key: "clientId", label: "PayPal client-id", placeholder: "AY…" },
  { key: "hostedButtonId", label: "Hosted-button id", placeholder: "ABC123…" },
  { key: "merchantEmail", label: "Merchant email", placeholder: "marthe@…" },
];

export default function PaypalControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [config, setConfig] = useState<Config | null>(null);
  const [drafts, setDrafts] = useState<Record<string, TenantConfig>>({});
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [newKey, setNewKey] = useState("");

  const apply = (cfg: Config) => {
    setConfig(cfg);
    setDrafts({ ...cfg.perTenant });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/paypal/config", { cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.config) apply(d.config as Config);
      else setMsg({ kind: "err", text: d?.error ?? `Load failed (HTTP ${res.status}).` });
    } catch {
      setMsg({ kind: "err", text: "Couldn’t reach the server." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const put = useCallback(async (patch: Record<string, unknown>): Promise<boolean> => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/paypal/config", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d?.error) {
        setMsg({ kind: "err", text: d?.error ? `Save failed: ${d.error}` : `Save failed (HTTP ${res.status}).` });
        return false;
      }
      if (d.config) apply(d.config as Config);
      return true;
    } catch {
      setMsg({ kind: "err", text: "Save failed — couldn’t reach the server." });
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const toggleGlobal = async () => {
    if (!config) return;
    const ok = await put({ globalKillswitch: !config.globalKillswitch });
    if (ok) setMsg({ kind: "ok", text: `Global killswitch ${!config.globalKillswitch ? "engaged" : "released"}.` });
  };

  const toggleTenant = async (key: string, enabled: boolean) => {
    const ok = await put({ tenant: { tenantKey: key, enabled } });
    if (ok) setMsg({ kind: "ok", text: `PayPal ${enabled ? "enabled" : "disabled"} for ${key}.` });
  };

  const saveCreds = async (key: string) => {
    const d = drafts[key];
    if (!d) return;
    const ok = await put({
      tenant: {
        tenantKey: key,
        label: d.label ?? "",
        clientId: d.clientId ?? "",
        hostedButtonId: d.hostedButtonId ?? "",
        merchantEmail: d.merchantEmail ?? "",
      },
    });
    if (ok) setMsg({ kind: "ok", text: `Saved credentials for ${key}.` });
  };

  const addTenant = async () => {
    const key = newKey.trim();
    if (!key) return;
    const ok = await put({ tenant: { tenantKey: key, enabled: false, label: key } });
    if (ok) {
      setNewKey("");
      setMsg({ kind: "ok", text: `Added ${key}. Set its credentials, then enable it.` });
    }
  };

  const setDraftField = (key: string, field: keyof TenantConfig, value: string) => {
    setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], [field]: value } }));
  };

  const tenants = config ? Object.entries(config.perTenant) : [];

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" $maxWidth="46rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>PayPal Faucet</ModalTitle>
              <Sub>Tenant PayPal — money goes straight to their own PayPal (off-stack, no tokens)</Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            {loading && <Dim>Loading…</Dim>}

            {config && (
              <>
                <GlobalRow $on={config.globalKillswitch}>
                  <div>
                    <RowTitle>Global killswitch</RowTitle>
                    <Dim>
                      {config.globalKillswitch
                        ? "ENGAGED — every tenant’s PayPal faucet is off."
                        : "Released — tenants follow their own enable flag."}
                    </Dim>
                  </div>
                  <KillBtn type="button" $on={config.globalKillswitch} disabled={busy} onClick={toggleGlobal}>
                    {config.globalKillswitch ? "Release" : "Engage"}
                  </KillBtn>
                </GlobalRow>

                {tenants.length === 0 && <Dim>No PayPal tenants yet — add one below.</Dim>}

                {tenants.map(([key, t]) => {
                  const d = drafts[key] ?? t;
                  return (
                    <Card key={key}>
                      <CardHead>
                        <div>
                          <strong>{t.label ?? key}</strong> <Mono>{key}</Mono>
                        </div>
                        <ToggleBtn
                          type="button"
                          $on={t.enabled}
                          disabled={busy}
                          onClick={() => toggleTenant(key, !t.enabled)}
                        >
                          {t.enabled ? "Enabled" : "Disabled"}
                        </ToggleBtn>
                      </CardHead>
                      <Fields>
                        {CRED_FIELDS.map((f) => (
                          <Field key={f.key}>
                            <FLabel>{f.label}</FLabel>
                            <FInput
                              value={(d[f.key] as string) ?? ""}
                              placeholder={f.placeholder}
                              onChange={(e) => setDraftField(key, f.key, e.target.value)}
                              disabled={busy}
                            />
                          </Field>
                        ))}
                      </Fields>
                      <SaveBtn type="button" disabled={busy} onClick={() => saveCreds(key)}>
                        Save credentials
                      </SaveBtn>
                    </Card>
                  );
                })}

                <AddRow>
                  <FInput
                    value={newKey}
                    placeholder="New tenant key (e.g. a site slug)"
                    onChange={(e) => setNewKey(e.target.value)}
                    disabled={busy}
                  />
                  <SaveBtn type="button" disabled={busy || !newKey.trim()} onClick={addTenant}>
                    Add tenant
                  </SaveBtn>
                </AddRow>

                {msg && (msg.kind === "ok" ? <OkText>{msg.text}</OkText> : <ErrText>{msg.text}</ErrText>)}

                <Note>
                  PayPal client-id and hosted-button-id are PUBLIC values (they ship in the page) — the
                  money settles in the tenant’s own PayPal, with their merchant-of-record and disputes.
                  Every change here is audited.
                </Note>
              </>
            )}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
