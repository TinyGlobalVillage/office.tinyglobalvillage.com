"use client";

// SuiteControlKit — shared building blocks for every Villagers "feature suite" master modal
// (CourseControlModal, StudioControlModal, and future suites), per checklist
// `feature-suite-villagers-tiles`. Each suite tile is the same shape: cross-tenant usage + health
// sections on top, a per-tenant enablement killswitch at the BOTTOM, all on the HardeningControlModal
// shell with an Activity Timeline. This kit factors out the ~250 lines of identical styled-components,
// the data-loading hook, and the killswitch section that were copy-pasted between Course and Studio.
//
// Server-side counterparts live in src/lib/suite-oversight.ts (isSafeSchema, TimelineRow,
// fetchAdminAuditRows). Build-for-sharing: a new suite imports these, supplies its own usage/health
// section bodies + config type, and gets a consistent console for free.

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { BanIcon, CheckIcon } from "../../icons";
import { Body, Err, Card, Row, RowMain, RowLabel, RowHelp, Switch, Banner } from "./SuiteControlKit.styles";
export { Body, Dim, Err, Card, CardHead, TenantName, Pill, Stats, Stat, StatN, StatL, Table, Row, RowMain, RowLabel, RowHelp, Switch, Banner } from "./SuiteControlKit.styles";

/* ── Shared contracts ─────────────────────────────────────────────────────────── */

/** The minimum shape every suite's per-tenant config row carries. Suites may extend it
 *  (e.g. Course adds `maxCourses`). */
export type SuiteTenantBase = { enabled: boolean; label?: string; schema: string };

/** The enablement config every suite tile reads/writes: a global killswitch + a per-tenant map
 *  keyed by site_id. */
export type SuiteConfigBase<TTenant extends SuiteTenantBase = SuiteTenantBase> = {
  globalKillswitch: boolean;
  perTenant: Record<string, TTenant>;
};

/* ── Shared helpers ───────────────────────────────────────────────────────────── */

/** Compact "Jun 14, 3:05 PM"-style stamp; falls back to the raw string on parse failure. */
export function fmtWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/* ── Data-loading hook ────────────────────────────────────────────────────────── */

export type UseSuiteControl<TCfg, TUsage> = {
  config: TCfg | null;
  usage: TUsage[] | null;
  loading: boolean;
  loadErr: string | null;
  saving: boolean;
  switchErr: string | null;
  /** PUT a single-control patch to /api/admin/<prefix>/config; returns true on success. */
  save: (patch: Record<string, unknown>) => Promise<boolean>;
};

/**
 * Loads a suite's enablement config + cross-tenant usage from
 * /api/admin/<prefix>/{config,usage} and exposes a `save(patch)` writer. Identical fetch/abort/error
 * plumbing for every suite tile — only the `prefix` differs.
 */
export function useSuiteControl<TCfg extends SuiteConfigBase<TTenant>, TUsage, TTenant extends SuiteTenantBase = SuiteTenantBase>(
  prefix: string,
): UseSuiteControl<TCfg, TUsage> {
  const [config, setConfig] = useState<TCfg | null>(null);
  const [usage, setUsage] = useState<TUsage[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [switchErr, setSwitchErr] = useState<string | null>(null);

  const loadConfig = useCallback(
    async (signal?: AbortSignal) => {
      const res = await fetch(`/api/admin/${prefix}/config`, { cache: "no-store", signal });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "config_load_failed");
      setConfig(d.config as TCfg);
    },
    [prefix],
  );

  const loadUsage = useCallback(
    async (signal?: AbortSignal) => {
      const res = await fetch(`/api/admin/${prefix}/usage`, { cache: "no-store", signal });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "usage_load_failed");
      setUsage(d.tenants as TUsage[]);
    },
    [prefix],
  );

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      setLoading(true);
      setLoadErr(null);
      try {
        await Promise.all([loadConfig(ac.signal), loadUsage(ac.signal)]);
      } catch (e) {
        if (!ac.signal.aborted) setLoadErr(String((e as Error)?.message ?? e));
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    })();
    return () => ac.abort();
  }, [loadConfig, loadUsage]);

  const save = useCallback(
    async (patch: Record<string, unknown>): Promise<boolean> => {
      setSaving(true);
      setSwitchErr(null);
      try {
        const res = await fetch(`/api/admin/${prefix}/config`, {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(patch),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.error ?? "save_failed");
        setConfig(d.config as TCfg);
        return true;
      } catch (e) {
        setSwitchErr(String((e as Error)?.message ?? e));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [prefix],
  );

  return { config, usage, loading, loadErr, saving, switchErr, save };
}

/* ── Killswitch section (BOTTOM of every suite modal) ─────────────────────────── */

export type KillswitchSectionProps<TTenant extends SuiteTenantBase> = {
  config: SuiteConfigBase<TTenant> | null;
  saving: boolean;
  switchErr: string | null;
  /** Capitalized suite name for the banner, e.g. "Course". */
  suiteLabel: string;
  /** Lower-case feature noun for per-tenant help, e.g. "course" → "course feature ON". */
  featureNoun: string;
  /** Flip the global killswitch. */
  onToggleGlobal: () => void;
  /** Flip one tenant's enablement. */
  onToggleTenant: (siteId: string, tc: TTenant) => void;
  /** Optional per-tenant extra control (e.g. Course's max-courses cap), rendered inside the card. */
  renderTenantExtra?: (siteId: string, tc: TTenant) => ReactNode;
};

export function KillswitchSection<TTenant extends SuiteTenantBase>({
  config,
  saving,
  switchErr,
  suiteLabel,
  featureNoun,
  onToggleGlobal,
  onToggleTenant,
  renderTenantExtra,
}: KillswitchSectionProps<TTenant>) {
  const tenantsCfg = useMemo(() => Object.entries(config?.perTenant ?? {}), [config]);
  const lower = suiteLabel.toLowerCase();
  return (
    <Body>
      {config && (
        <Banner $danger={config.globalKillswitch}>
          {config.globalKillswitch ? <BanIcon size={15} /> : <CheckIcon size={15} />}
          {config.globalKillswitch
            ? `GLOBAL KILLSWITCH ENGAGED — ${lower} suite blocked for ALL tenants`
            : `${suiteLabel} suite live (per-tenant settings below)`}
        </Banner>
      )}
      <Row>
        <RowMain>
          <RowLabel>Global killswitch</RowLabel>
          <RowHelp>
            Emergency master off-switch — instantly blocks every {lower} op for every tenant. Rarely
            used. Default OFF. Takes effect immediately, no redeploy.
          </RowHelp>
        </RowMain>
        <Switch
          $on={!!config?.globalKillswitch}
          $danger
          disabled={saving || !config}
          aria-label="Toggle global killswitch"
          onClick={onToggleGlobal}
        />
      </Row>

      {tenantsCfg.map(([siteId, tc]) => (
        <Card key={siteId}>
          <Row>
            <RowMain>
              <RowLabel>{tc.label ?? siteId}</RowLabel>
              <RowHelp>
                schema: {tc.schema} · {tc.enabled ? `${featureNoun} feature ON` : `${featureNoun} feature OFF`}
              </RowHelp>
            </RowMain>
            <Switch
              $on={tc.enabled}
              disabled={saving}
              aria-label={`Toggle ${featureNoun} for ${tc.label ?? siteId}`}
              onClick={() => onToggleTenant(siteId, tc)}
            />
          </Row>
          {renderTenantExtra?.(siteId, tc)}
        </Card>
      ))}
      {switchErr && <Err>Couldn&apos;t save — {switchErr}. The change did NOT take effect.</Err>}
    </Body>
  );
}
