"use client";

// ProfileEnginesModal — who gets a bespoke Profile tab (plan 31/32).
//
// The two profile engines (Cosmic Profile, Starseed) stopped being one app's
// private code when they became @tgv packages, so "which member sees one" had to
// stop being answered by which app they logged into. This is where an operator
// answers it: pick the engine, find the person, tick the box.
//
// THE SITE IS NOT PICKABLE. Each engine belongs to the site(s) the catalog names
// (in code, in @tgv/module-dashboard/profile-engines/catalog), and the API
// derives it — so there is no control here that could hand Resonant Weaver's
// engine to a Refusionist member. Ticking is the UNLOCK half of the gate; being
// a member of the site at all is the other half, and that one isn't ours to set.
//
// Sibling of DashboardConfigModal (the global feature killswitch): that board is
// per-FEATURE for everyone, this one is per-MEMBER for one feature. Both audit.

import { useCallback, useEffect, useMemo, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { Sub, Legend, LegendItem, SearchRow, SearchInput, List, Row, RowLeft, FName, FMeta, Seg, SegBtn, Check, TpgRow, TpgInfo, TpgControls, TpgSelect, TpgBtn, Dim, Note, ErrText } from "./ProfileEnginesModal.styles";

type EngineDef = { key: string; label: string; blurb: string; site: string | null };
type MemberRow = {
  memberId: string;
  name: string | null;
  email: string;
  username: string | null;
  enabled: boolean;
  grantedBy: string | null;
  grantedAt: string | null;
};

const PAGE_SIZES = [5, 10, 25, 50];

export default function ProfileEnginesModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [engines, setEngines] = useState<EngineDef[]>([]);
  const [engine, setEngine] = useState<string>("");
  const [site, setSite] = useState<string | null>(null);
  const [rows, setRows] = useState<MemberRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (engine) qs.set("engine", engine);
      if (search.trim()) qs.set("search", search.trim());
      const r = await fetch(`/api/admin/profile-engines?${qs}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.ok === false) {
        setError(d.error ?? `HTTP ${r.status}`);
        return;
      }
      setEngines(Array.isArray(d.engines) ? d.engines : []);
      if (!engine && d.engine) setEngine(d.engine);
      setSite(d.site ?? null);
      setRows(Array.isArray(d.rows) ? d.rows : []);
      setTotal(Number(d.total) || 0);
    } catch {
      setError("Couldn't reach the server.");
    }
  }, [engine, page, pageSize, search]);

  // Debounced so typing in the search box doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => void load(), 200);
    return () => clearTimeout(t);
  }, [load]);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const activeEngine = useMemo(() => engines.find((e) => e.key === engine), [engines, engine]);

  const toggle = async (row: MemberRow) => {
    setBusyId(row.memberId);
    const next = !row.enabled;
    const prev = rows;
    setRows((rs) => rs?.map((r) => (r.memberId === row.memberId ? { ...r, enabled: next } : r)) ?? rs);
    try {
      const r = await fetch("/api/admin/profile-engines", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId: row.memberId, engine, enabled: next }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.ok === false) {
        setRows(prev ?? null);
        setError(d.error ?? `Set failed (HTTP ${r.status}).`);
      } else {
        setError(null);
        await load();
      }
    } catch {
      setRows(prev ?? null);
      setError("Set failed — couldn't reach the server.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="cyan" $maxWidth="46rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>Profile Engines</ModalTitle>
              <Sub>Who gets a bespoke Profile tab — per member, per engine</Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Seg>
            {engines.map((e) => (
              <SegBtn
                key={e.key}
                type="button"
                $active={e.key === engine}
                $color={e.key === engine ? colors.cyan : colors.gold}
                onClick={() => {
                  setEngine(e.key);
                  setPage(1);
                }}
              >
                {e.label}
              </SegBtn>
            ))}
          </Seg>

          {activeEngine && (
            <Legend>
              <LegendItem>{activeEngine.blurb}</LegendItem>
              <LegendItem>
                Belongs to <strong>{activeEngine.site ?? "no site"}</strong> — only its members can
                be ticked, and that list is code, not a setting.
              </LegendItem>
            </Legend>
          )}

          <SearchRow>
            <SearchInput
              value={search}
              placeholder="Search members by name, email or handle…"
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </SearchRow>

          {error && <ErrText>{error}</ErrText>}

          {!rows ? (
            <Dim>Loading…</Dim>
          ) : rows.length === 0 ? (
            <Dim>No members match.</Dim>
          ) : (
            <List>
              {rows.map((r) => (
                <Row key={r.memberId} $on={r.enabled}>
                  <RowLeft>
                    <FName>{r.name ?? r.username ?? r.email}</FName>
                    <FMeta>
                      {r.email}
                      {r.enabled && r.grantedBy ? ` · granted by ${r.grantedBy}` : ""}
                    </FMeta>
                  </RowLeft>
                  <Check
                    type="button"
                    role="switch"
                    aria-checked={r.enabled}
                    aria-label={`${r.enabled ? "Revoke" : "Grant"} ${activeEngine?.label ?? engine} for ${r.email}`}
                    $on={r.enabled}
                    disabled={busyId === r.memberId}
                    onClick={() => void toggle(r)}
                  >
                    {r.enabled ? "✓" : ""}
                  </Check>
                </Row>
              ))}
            </List>
          )}

          <TpgRow>
            <TpgInfo>
              Page {page} of {pages} · {total} result{total === 1 ? "" : "s"}
            </TpgInfo>
            <TpgControls>
              <TpgSelect
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n} / page
                  </option>
                ))}
              </TpgSelect>
              <TpgBtn type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                ‹
              </TpgBtn>
              <TpgBtn
                type="button"
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
              >
                ›
              </TpgBtn>
            </TpgControls>
          </TpgRow>

          <Note>
            Ticking a member unlocks the engine on their dashboard for that site; unticking keeps
            the row and records the withdrawal. Every change is audited. For Refusionist this also
            sets the site&apos;s own <code>cosmic_profile_enabled</code> flag, which is what the
            live app still reads — until its tables move to the shared schema.
          </Note>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
