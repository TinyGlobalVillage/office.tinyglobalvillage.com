"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { colors } from "@/app/theme";
import TopNav from "@/app/components/TopNav";
import { VERTICALS, TIERS, type VerticalId, type TierId } from "@tgv/module-registry";
import { Main, HeaderRow, Title, Sub, NewLink, TableWrap, Table, Pill, Empty, ErrorBox, SectionTitle, MonoId, LSTrack, LSKnob } from "./page.styles";

type MemberRow = {
  id: string;
  clientName: string;
  domain: string;
  subdomain: string | null;
  vertical: string;
  tier: string;
  modules: string[];
  storageGb: number;
  customFlag: boolean;
  stripeMode: string;
  connectedAccountId: number | null;
  deployStatus: string;
  repoUrl: string | null;
  pm2Name: string | null;
  deployedAt: string | null;
  createdAt: string;
};

const STATUS_COLOR: Record<string, string> = {
  pending: colors.gold,
  deploying: "#00bfff",
  live: "#00dc64",
  failed: colors.red,
};

// ── Yellow Pages — Founding members ─────────────────────────────────────
// Backed by /api/admin/members/founding (union of founding rows + known
// tenant Sites + platform members). Toggle flips billing on the member's
// existing listings token↔founding server-side.

type FoundingRow = {
  site_id: string;
  label: string;
  source: "founding" | "site" | "tenant";
  active: boolean;
  revoked_at: string | null;
};

const SOURCE_COLOR: Record<FoundingRow["source"], string> = {
  founding: colors.gold,
  site: colors.cyan,
  tenant: colors.pink,
};
function GoldSwitch({ on, onChange, disabled }: { on: boolean; onChange: (n: boolean) => void; disabled?: boolean }) {
  return (
    <LSTrack $on={on} type="button" onClick={() => !disabled && onChange(!on)} disabled={disabled}>
      <LSKnob $on={on} />
    </LSTrack>
  );
}

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

function verticalName(id: string) {
  return VERTICALS[id as VerticalId]?.name ?? id;
}

function tierName(id: string) {
  return TIERS[id as TierId]?.name ?? id;
}

export default function MembersPage() {
  const [rows, setRows] = useState<MemberRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Yellow Pages founding-members section state
  const [ypRows, setYpRows] = useState<FoundingRow[] | null>(null);
  const [ypError, setYpError] = useState<string | null>(null);
  const [ypBusy, setYpBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/members")
      .then(async (r) => {
        const j = await r.json();
        if (!active) return;
        if (!j.ok) {
          setError(j.error ?? "fetch failed");
          return;
        }
        setRows(j.members);
      })
      .catch((e) => active && setError(e.message ?? "network error"));
    return () => {
      active = false;
    };
  }, []);

  const loadFounding = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/members/founding");
      const j = await r.json();
      if (!j.ok) {
        setYpError(j.error ?? "fetch failed");
        return;
      }
      setYpRows(j.rows);
    } catch (e) {
      setYpError(e instanceof Error ? e.message : "network error");
    }
  }, []);

  useEffect(() => {
    void loadFounding();
  }, [loadFounding]);

  async function toggleFounding(row: FoundingRow) {
    const next = !row.active;
    setYpBusy(row.site_id);
    setYpError(null);
    // Optimistic flip; authoritative state comes back via refetch.
    setYpRows(
      (prev) =>
        prev?.map((r) =>
          r.site_id === row.site_id ? { ...r, active: next } : r,
        ) ?? prev,
    );
    try {
      const r = await fetch("/api/admin/members/founding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId: row.site_id, on: next, label: row.label }),
      });
      const j = await r.json();
      if (!j.ok) {
        throw new Error(
          j.reason === "not_founding"
            ? "Member is not currently a founding member"
            : (j.error ?? "toggle failed"),
        );
      }
      await loadFounding();
    } catch (e) {
      // Revert the optimistic flip.
      setYpRows(
        (prev) =>
          prev?.map((r) =>
            r.site_id === row.site_id ? { ...r, active: row.active } : r,
          ) ?? prev,
      );
      setYpError(e instanceof Error ? e.message : "toggle failed");
    } finally {
      setYpBusy(null);
    }
  }

  return (
    <>
      <TopNav />
      <Main>
        <HeaderRow>
          <div>
            <Title>Members</Title>
            <Sub>TGV platform tenants — every deployed client site.</Sub>
          </div>
          <NewLink href="/dashboard/villagers">+ Onboard villager</NewLink>
        </HeaderRow>

        {error && <ErrorBox>Error loading members: {error}</ErrorBox>}

        {rows === null && !error && <Empty>Loading…</Empty>}

        {rows && rows.length === 0 && (
          <Empty>
            No members yet. Use <Link href="/dashboard/villagers">Onboard villager</Link> to create one.
          </Empty>
        )}

        {rows && rows.length > 0 && (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Domain</th>
                  <th>Vertical</th>
                  <th>Tier</th>
                  <th>Modules</th>
                  <th>Storage</th>
                  <th>Stripe</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td>
                      {m.clientName}
                      {m.customFlag && (
                        <>
                          {" "}
                          <Pill $color={colors.gold}>custom</Pill>
                        </>
                      )}
                    </td>
                    <td>
                      {m.domain}
                      {m.subdomain && (
                        <span style={{ opacity: 0.6 }}> · {m.subdomain}</span>
                      )}
                    </td>
                    <td>{verticalName(m.vertical)}</td>
                    <td>{tierName(m.tier)}</td>
                    <td>{m.modules.length === 0 ? "—" : m.modules.join(", ")}</td>
                    <td>{m.storageGb} GB</td>
                    <td>
                      <Pill $color={m.stripeMode === "standalone" ? colors.gold : colors.pink}>
                        {m.stripeMode}
                      </Pill>
                    </td>
                    <td>
                      <Pill $color={STATUS_COLOR[m.deployStatus] ?? colors.pink}>
                        {m.deployStatus}
                      </Pill>
                    </td>
                    <td>{fmtDate(m.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}

        {/* ── Yellow Pages — Founding members ───────────────────────── */}
        <div>
          <SectionTitle>Yellow Pages — Founding members</SectionTitle>
          <Sub>Founding members get unlimited free Yellow Pages listings.</Sub>
        </div>

        {ypError && <ErrorBox>Yellow Pages founding members: {ypError}</ErrorBox>}

        {ypRows === null && !ypError && <Empty>Loading…</Empty>}

        {ypRows && ypRows.length === 0 && (
          <Empty>No members known to Yellow Pages yet.</Empty>
        )}

        {ypRows && ypRows.length > 0 && (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Source</th>
                  <th>Member ID</th>
                  <th>Founding</th>
                </tr>
              </thead>
              <tbody>
                {ypRows.map((r) => (
                  <tr key={r.site_id}>
                    <td>{r.label}</td>
                    <td>
                      <Pill $color={SOURCE_COLOR[r.source]}>{r.source}</Pill>
                    </td>
                    <td>
                      <MonoId>{r.site_id}</MonoId>
                    </td>
                    <td>
                      <GoldSwitch
                        on={r.active}
                        disabled={ypBusy === r.site_id}
                        onChange={() => void toggleFounding(r)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </Main>
    </>
  );
}
