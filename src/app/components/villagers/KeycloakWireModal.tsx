"use client";

// KeycloakWireModal — E18: wire a tenant app to Keycloak as an OIDC
// relying-party, from the Villagers surface.
//
// The operator-shaped version of Group D's manual per-site kcadm steps:
// pick a deployed app (any clients/<domain>/ with a .env.local), and one
// click creates the confidential realm client (slashed + unslashed callback
// forms), mints the secret, and file-drops KC_ISSUER / KC_CLIENT_ID /
// KC_CLIENT_SECRET into that app's .env.local — the secret never reaches
// this browser. Flipping AUTH_IDP=keycloak (the D9 cutover flag) is a
// separate, default-OFF option so wiring stays reversible prep, not a
// cutover. Everything lands in the Keycloak HCM's activity timeline.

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
import { askConfirm } from "../dialogService";
import { Sub, Stack, Row, CandidateRow, Mono, Pill, WireBtn, ToggleBtn, Note, ErrorText, ResultBox } from "./KeycloakWireModal.styles";

type Candidate = {
  domain: string;
  authIdp: string | null;
  envHasKcClient: boolean;
  kcClientExists: boolean;
  redirectUris: string[];
};

export default function KeycloakWireModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [candidates, setCandidates] = useState<Candidate[] | null>(null);
  const [includeLoginRedirect, setIncludeLoginRedirect] = useState(true);
  const [setAuthIdp, setSetAuthIdp] = useState(false);
  const [busyDomain, setBusyDomain] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/hardening/keycloak/wire-client", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) {
        setError(`Candidate scan failed (HTTP ${res.status})`);
        return;
      }
      setError(null);
      setCandidates(((await res.json()).candidates ?? []) as Candidate[]);
    } catch {
      setError("Candidate scan failed (network)");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const wire = useCallback(async (c: Candidate) => {
    const confirmed = await askConfirm({
      title: `Wire ${c.domain} to Keycloak?`,
      message: c.kcClientExists
        ? "Reuses the existing realm client and file-drops any missing KC_* keys into the app's .env.local (existing keys untouched)."
        : `Creates realm client ${c.domain} and file-drops KC_* into the app's .env.local (existing keys untouched).`,
      detail: setAuthIdp
        ? "AUTH_IDP WILL be flipped to keycloak — the app cuts over on its next pm2 reload."
        : "AUTH_IDP stays as-is; cutover remains a separate step.",
      confirmLabel: "Wire",
    });
    if (!confirmed) return;
    setBusyDomain(c.domain);
    try {
      const res = await fetch("/api/hardening/keycloak/wire-client", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ domain: c.domain, includeLoginRedirect, setAuthIdp }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResults(prev => ({ ...prev, [c.domain]: `FAILED: ${body.error ?? `HTTP ${res.status}`}` }));
      } else {
        const lines = [
          body.createdClient ? "realm client CREATED" : "realm client reused",
          body.wroteEnv?.length ? `env written: ${body.wroteEnv.join(", ")}` : "env: nothing to write",
          body.skippedEnv?.length ? `env skipped (already set): ${body.skippedEnv.join(", ")}` : null,
          body.authIdpSet ? "AUTH_IDP=keycloak SET" : null,
          ...(body.nextSteps ?? []).map((s: string) => `next: ${s}`),
        ].filter(Boolean);
        setResults(prev => ({ ...prev, [c.domain]: lines.join("\n") }));
        load();
      }
    } catch {
      setResults(prev => ({ ...prev, [c.domain]: "FAILED: network error" }));
    } finally {
      setBusyDomain(null);
    }
  }, [includeLoginRedirect, setAuthIdp, load]);

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" $maxWidth="52rem" onClick={e => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>Wire Client to Keycloak</ModalTitle>
              <Sub>
                Provision a deployed tenant app as an OIDC relying-party — client, secret
                file-drop, redirect URIs. The secret never leaves the server.
              </Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            <Row>
              <ToggleBtn
                type="button"
                $on={includeLoginRedirect}
                onClick={() => setIncludeLoginRedirect(v => !v)}
              >
                register /login return URIs: {includeLoginRedirect ? "on" : "off"}
              </ToggleBtn>
              <ToggleBtn
                type="button"
                $on={setAuthIdp}
                onClick={() => setSetAuthIdp(v => !v)}
              >
                flip AUTH_IDP=keycloak now: {setAuthIdp ? "on" : "off"}
              </ToggleBtn>
            </Row>
            <Note>
              Wiring is reversible prep: the app keeps its current login until AUTH_IDP flips
              (and needs a `pm2 reload &lt;app&gt; --update-env` either way). /login return URIs let
              enrollment emails land back on the tenant&apos;s own login page later.
            </Note>
            {error && <ErrorText>{error}</ErrorText>}
            {candidates === null && !error && <Note>Scanning clients/ + realm…</Note>}
            {candidates?.length === 0 && <Note>No deployable apps found under clients/.</Note>}
            {candidates?.map(c => {
              const fullyWired = c.kcClientExists && c.envHasKcClient;
              return (
                <CandidateRow key={c.domain}>
                  <Row>
                    <Mono>{c.domain}</Mono>
                    <Pill $tone={c.kcClientExists ? "ok" : "muted"}>
                      {c.kcClientExists ? "realm client OK" : "no realm client"}
                    </Pill>
                    <Pill $tone={c.envHasKcClient ? "ok" : "muted"}>
                      {c.envHasKcClient ? "env wired" : "env not wired"}
                    </Pill>
                    <Pill $tone={c.authIdp === "keycloak" ? "ok" : "warn"}>
                      AUTH_IDP: {c.authIdp ?? "unset"}
                    </Pill>
                    <WireBtn
                      type="button"
                      disabled={busyDomain !== null || (fullyWired && c.authIdp === "keycloak" && !setAuthIdp)}
                      onClick={() => wire(c)}
                    >
                      {busyDomain === c.domain ? "Wiring…" : fullyWired ? "Re-check / repair" : "Wire"}
                    </WireBtn>
                  </Row>
                  {results[c.domain] && <ResultBox>{results[c.domain]}</ResultBox>}
                </CandidateRow>
              );
            })}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
