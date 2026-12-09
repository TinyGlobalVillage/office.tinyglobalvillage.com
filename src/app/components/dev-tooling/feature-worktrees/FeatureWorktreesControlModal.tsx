"use client";

// FeatureWorktreesControlModal — Office surface for the git-worktree feature
// isolation tool (skill: /srv/refusion-core/skills/worktree-isolation/, wrapper:
// /srv/refusion-core/utils/scripts/git/feature, slash command: /feature).
//
// Shows both Linux users' (admin + marmar) active worktrees side by side,
// supports per-row Finalize (squash/merge/discard/keep), Prune (dry-run /
// live), and tails /var/log/claude-feature-prune.log.

import { useCallback, useEffect, useMemo, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalSubtitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../../NeonX";
import { askConfirm } from "../../dialogService";
import { Stack, Section, SectionTitle, Qmbm, Table, TH, Cell, UserChip, Btn, PruneRow, LogPre, Toast } from "./FeatureWorktreesControlModal.styles";

/* ── Types (mirror the API route) ─────────────────────────────── */

export type LinuxUser = "admin" | "marmar";

type Worktree = {
  user: LinuxUser;
  name: string;
  repoBasename: string;
  repoRoot: string | null;
  worktreePath: string;
  branch: string;
  baseBranch: string;
  baseSha: string | null;
  createdAt: string | null;
  lastActiveAt: string | null;
  existsOnDisk: boolean;
};

type GetResponse = {
  worktrees: Worktree[];
  cron: string[];
  pruneLog: { lines: string[]; mtime: string | null };
};

type DoneMode = "s" | "m" | "d" | "k";

/* ── Helpers ──────────────────────────────────────────────────── */

function relTime(iso: string | null): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "—";
  const d = Date.now() - t;
  const m = Math.floor(d / 60_000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}

/* ── Component ────────────────────────────────────────────────── */

export type FeatureWorktreesControlModalProps = {
  onClose: () => void;
};

export default function FeatureWorktreesControlModal({
  onClose,
}: FeatureWorktreesControlModalProps) {
  useEscapeToClose({ open: true, onClose });

  const [data, setData] = useState<GetResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "err"; msg: string } | null>(
    null,
  );

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/feature-worktrees", { cache: "no-store" });
      if (r.ok) {
        const j = (await r.json()) as GetResponse;
        setData(j);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 12_000);
    return () => clearInterval(id);
  }, [refresh]);

  const callAction = useCallback(
    async (
      label: string,
      body: Record<string, unknown>,
    ): Promise<void> => {
      setBusy(label);
      setToast(null);
      try {
        const r = await fetch("/api/feature-worktrees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const j = (await r.json()) as {
          ok?: boolean;
          stdout?: string;
          stderr?: string;
          error?: string;
        };
        if (r.ok && j.ok) {
          setToast({
            tone: "ok",
            msg:
              (j.stdout?.trim() || "Done.") +
              (j.stderr ? `\n${j.stderr.trim()}` : ""),
          });
        } else {
          setToast({
            tone: "err",
            msg:
              j.error ??
              (j.stderr?.trim() || j.stdout?.trim() || `HTTP ${r.status}`),
          });
        }
      } catch (e) {
        setToast({ tone: "err", msg: String(e) });
      } finally {
        setBusy(null);
        await refresh();
      }
    },
    [refresh],
  );

  const wt = data?.worktrees ?? [];

  const grouped = useMemo(() => {
    const m = new Map<LinuxUser, Worktree[]>();
    for (const w of wt) {
      const arr = m.get(w.user) ?? [];
      arr.push(w);
      m.set(w.user, arr);
    }
    return m;
  }, [wt]);

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer
        $accent="cyan"
        $maxWidth="64rem"
        onClick={(e) => e.stopPropagation()}
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.cyan}>🌲 Feature Worktrees</ModalTitle>
            <ModalSubtitle>
              git-worktree feature isolation — list active, finalize, prune
            </ModalSubtitle>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} aria-label="Close" />
        </ModalHeader>

        <ModalBody>
          <Stack>
            <Section>
              <SectionTitle>What is this?</SectionTitle>
              <Qmbm>
                Every non-trivial feature gets its own git worktree + branch,
                isolated under{" "}
                <code>~/.claude/worktrees/&lt;repo&gt;/&lt;name&gt;/</code>.
                Operators can start one with{" "}
                <code>/feature start &lt;name&gt;</code> in any Claude chat,
                close it with <code>/feature done</code>. This panel shows both
                Linux users&apos; active worktrees and lets you finalize or
                prune them without leaving Office.{"\n\n"}
                Skill: <code>/srv/refusion-core/skills/worktree-isolation/</code>
                {" · "}wrapper:{" "}
                <code>/srv/refusion-core/utils/scripts/git/feature</code>
              </Qmbm>
            </Section>

            <Section>
              <SectionTitle>Active worktrees ({wt.length})</SectionTitle>
              {loading && !data ? (
                <Qmbm>Loading…</Qmbm>
              ) : wt.length === 0 ? (
                <Qmbm>
                  No active worktrees on either user. To start one, type{" "}
                  <code>/feature start &lt;name&gt;</code> in a Claude chat.
                </Qmbm>
              ) : (
                <Table>
                  <TH>User</TH>
                  <TH>Name / Branch</TH>
                  <TH>Repo / Base</TH>
                  <TH>Path</TH>
                  <TH>Created</TH>
                  <TH>Last active</TH>
                  <TH>Finalize</TH>
                  {[...grouped.entries()]
                    .sort(([a], [b]) => (a < b ? -1 : 1))
                    .flatMap(([user, items]) =>
                      items.map((w) => (
                        <FinalizeRow
                          key={`${user}/${w.name}`}
                          w={w}
                          busy={busy}
                          onAction={(mode) =>
                            void callAction(
                              `${w.user}:${w.name}:${mode}`,
                              {
                                action: "done",
                                user: w.user,
                                name: w.name,
                                mode,
                              },
                            )
                          }
                        />
                      )),
                    )}
                </Table>
              )}
            </Section>

            <Section>
              <SectionTitle>Prune</SectionTitle>
              <Qmbm>
                Removes worktree directories untouched for N days. Branches are
                kept; only the working directory + registry entry go. Default
                threshold matches the daily cron (14 days).
              </Qmbm>
              <PruneRow>
                <Btn
                  disabled={!!busy}
                  onClick={() =>
                    void callAction("admin:prune-dry", {
                      action: "prune",
                      user: "admin",
                      dryRun: true,
                      days: 14,
                    })
                  }
                >
                  Dry-run (admin, 14d)
                </Btn>
                <Btn
                  disabled={!!busy}
                  onClick={() =>
                    void callAction("marmar:prune-dry", {
                      action: "prune",
                      user: "marmar",
                      dryRun: true,
                      days: 14,
                    })
                  }
                >
                  Dry-run (marmar, 14d)
                </Btn>
                <Btn
                  $tone="warn"
                  disabled={!!busy}
                  onClick={async () => {
                    if (
                      !(await askConfirm({
                        title: "Prune worktrees?",
                        message: "Live prune of admin worktrees older than 14d — proceed?",
                        confirmLabel: "Prune",
                      }))
                    )
                      return;
                    void callAction("admin:prune", {
                      action: "prune",
                      user: "admin",
                      dryRun: false,
                      days: 14,
                    });
                  }}
                >
                  Prune live (admin, 14d)
                </Btn>
                <Btn
                  $tone="warn"
                  disabled={!!busy}
                  onClick={async () => {
                    if (
                      !(await askConfirm({
                        title: "Prune worktrees?",
                        message: "Live prune of marmar worktrees older than 14d — proceed?",
                        confirmLabel: "Prune",
                      }))
                    )
                      return;
                    void callAction("marmar:prune", {
                      action: "prune",
                      user: "marmar",
                      dryRun: false,
                      days: 14,
                    });
                  }}
                >
                  Prune live (marmar, 14d)
                </Btn>
              </PruneRow>
            </Section>

            <Section>
              <SectionTitle>Auto-prune schedule</SectionTitle>
              <Qmbm>
                Cron file: <code>/etc/cron.d/claude-feature-prune</code>
              </Qmbm>
              <LogPre>
                {(data?.cron ?? []).join("\n") || "(no cron entries)"}
              </LogPre>
            </Section>

            <Section>
              <SectionTitle>
                Recent activity — /var/log/claude-feature-prune.log
                {data?.pruneLog.mtime
                  ? `  · updated ${relTime(data.pruneLog.mtime)}`
                  : ""}
              </SectionTitle>
              <LogPre>
                {data?.pruneLog.lines.length
                  ? data.pruneLog.lines.join("\n")
                  : "(log empty)"}
              </LogPre>
            </Section>

            {toast && <Toast $tone={toast.tone}>{toast.msg}</Toast>}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}

/* ── Row sub-component ────────────────────────────────────────── */

function FinalizeRow({
  w,
  busy,
  onAction,
}: {
  w: Worktree;
  busy: string | null;
  onAction: (mode: DoneMode) => void;
}) {
  const rowBusy = busy?.startsWith(`${w.user}:${w.name}:`);
  return (
    <>
      <Cell>
        <UserChip $user={w.user}>{w.user}</UserChip>
      </Cell>
      <Cell title={w.branch}>
        🌲 {w.name}
        <div style={{ fontSize: "0.65rem", color: "var(--t-textFaint)" }}>
          {w.branch}
        </div>
      </Cell>
      <Cell title={w.repoRoot ?? ""}>
        {w.repoBasename}
        <div style={{ fontSize: "0.65rem", color: "var(--t-textFaint)" }}>
          off {w.baseBranch}
        </div>
      </Cell>
      <Cell $dim={!w.existsOnDisk} title={w.worktreePath}>
        {w.existsOnDisk ? "✅" : "⚠️"} {w.worktreePath.replace(/^.*\//, "")}
      </Cell>
      <Cell $dim>{relTime(w.createdAt)}</Cell>
      <Cell $dim>{relTime(w.lastActiveAt)}</Cell>
      <Cell style={{ display: "flex", gap: "0.2rem", flexWrap: "wrap" }}>
        <Btn
          disabled={!!busy}
          onClick={() => onAction("s")}
          title="Squash onto base"
        >
          {rowBusy ? "…" : "Squash"}
        </Btn>
        <Btn
          disabled={!!busy}
          onClick={() => onAction("k")}
          title="Keep branch, drop worktree dir"
        >
          Keep
        </Btn>
        <Btn
          $tone="danger"
          disabled={!!busy}
          onClick={async () => {
            if (
              !(await askConfirm({
                title: "Discard worktree?",
                message: `Discard worktree + branch feature/${w.name} (${w.user})? This deletes the branch.`,
                confirmLabel: "Discard",
              }))
            )
              return;
            onAction("d");
          }}
        >
          Discard
        </Btn>
      </Cell>
    </>
  );
}
