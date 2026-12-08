"use client";

import { useEffect, useState, useCallback } from "react";
import { rgb } from "../theme";
import Tooltip from "./ui/Tooltip";
import { UpdRows, UpdRow, ClassTag, UpdText, UpdHead, UpdWhy, Card, Header, HeaderLeft, Emoji, Title, CountLabel, SkeletonBar, ItemList, AnnouncementCard, HeaderRow, InfoCol, AnnTitle, AnnDate, DismissBtn, ProjectName, ProjectGroup, PillWrap, Pill, Arrow, MajorTag } from "./AnnouncementsPanel.styles";

/* ── Types ─────────────────────────────────────────────────── */

type DepUpdate = {
  package: string;
  current: string;
  latest: string;
  type: string;
};

type ProjectUpdates = {
  name: string;
  dir: string;
  updates: DepUpdate[];
};

type RecordingsStorageData = {
  sizeBytes: number;
  sizeGB: number;
  thresholdGB: number;
  recordingCount: number;
  recordingsDir: string;
};

type StackUpdateItem = {
  key: string;
  name: string;
  kind: "npm" | "server";
  current: string;
  latest: string;
  class: "security" | "perf" | "feature" | "major";
  why: string;
  url?: string;
};

type Announcement = {
  id: string;
  created_at: string;
  title: string;
  type: "dep-update" | "recordings-storage" | "sip-attack" | "stack-update";
  status: "pending" | "dismissed";
  dismissed_by?: string;
  dismissed_at?: string;
  data:
    | { projects: ProjectUpdates[]; total_updates: number }
    | RecordingsStorageData
    | Record<string, unknown>;
};

/* ── Stack updates (utils/scripts/stack-updates) ───────────── */

const CLASS_TONE: Record<StackUpdateItem["class"], keyof typeof rgb> = {
  security: "red",
  major: "pink",
  perf: "green",
  feature: "cyan",
};
const CLASS_LABEL: Record<StackUpdateItem["class"], string> = {
  security: "Security",
  major: "Major",
  perf: "Faster",
  feature: "Feature",
};

/* ── Component ─────────────────────────────────────────────── */

export default function AnnouncementsPanel({
  className = "",
}: {
  className?: string;
}) {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissing, setDismissing] = useState<string | null>(null);

  const pending = items.filter((a) => a.status === "pending");

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/announcements");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    poll();
    const id = setInterval(poll, 60_000);
    return () => clearInterval(id);
  }, [poll]);

  const dismiss = async (id: string) => {
    setDismissing(id);
    try {
      const res = await fetch("/api/announcements", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((a) =>
            a.id === id ? { ...a, status: "dismissed" as const } : a
          )
        );
      }
    } finally {
      setDismissing(null);
    }
  };

  if (!loading && pending.length === 0) return null;

  return (
    <Card className={className}>
      <Header>
        <HeaderLeft>
          <Emoji>&#x1f4e6;</Emoji>
          <Title>Pending Updates</Title>
        </HeaderLeft>
        {!loading && (
          <CountLabel>
            {pending.length} announcement{pending.length !== 1 ? "s" : ""}
          </CountLabel>
        )}
      </Header>

      {loading ? (
        <SkeletonBar />
      ) : (
        <ItemList>
          {pending.map((ann) => (
            <AnnouncementCard key={ann.id}>
              <HeaderRow>
                <InfoCol>
                  <AnnTitle>{ann.title}</AnnTitle>
                  <AnnDate>
                    {new Date(ann.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </AnnDate>
                </InfoCol>
                <DismissBtn
                  onClick={() => dismiss(ann.id)}
                  disabled={dismissing === ann.id}
                >
                  {dismissing === ann.id ? "…" : "Dismiss"}
                </DismissBtn>
              </HeaderRow>

              {ann.type === "dep-update" &&
                "projects" in ann.data &&
                Array.isArray((ann.data as { projects?: unknown }).projects) &&
                (ann.data as { projects: ProjectUpdates[] }).projects.length > 0 && (
                  <ProjectGroup>
                    {(ann.data as { projects: ProjectUpdates[] }).projects.map((proj) => (
                      <div key={proj.name}>
                        <ProjectName>{proj.name}</ProjectName>
                        <PillWrap>
                          {proj.updates.map((u) => {
                            const isMajor = u.type === "major";
                            return (
                              <Pill
                                key={u.package}
                                $isMajor={isMajor}
                                title={`${u.package}: ${u.current} → ${u.latest}`}
                              >
                                {u.package}{" "}
                                <Arrow>
                                  {u.current} &rarr;
                                </Arrow>{" "}
                                {u.latest}
                                {isMajor && <MajorTag>MAJOR</MajorTag>}
                              </Pill>
                            );
                          })}
                        </PillWrap>
                      </div>
                    ))}
                  </ProjectGroup>
                )}
              {ann.type === "stack-update" && Array.isArray((ann.data as { items?: unknown }).items) && (
                <UpdRows>
                  {(ann.data as { items: StackUpdateItem[] }).items.map((u) => (
                    <UpdRow key={u.key}>
                      <Tooltip label={u.kind === "server" ? "RCS service" : "App package"}>
                        <ClassTag $tone={CLASS_TONE[u.class] ?? "cyan"}>{CLASS_LABEL[u.class] ?? u.class}</ClassTag>
                      </Tooltip>
                      <UpdText>
                        <UpdHead>
                          <b>{u.name}</b> {u.current} &rarr; {u.latest}
                          {u.url && (
                            <a href={u.url} target="_blank" rel="noreferrer noopener">notes</a>
                          )}
                        </UpdHead>
                        <UpdWhy>{u.why}</UpdWhy>
                      </UpdText>
                    </UpdRow>
                  ))}
                </UpdRows>
              )}
              {ann.type === "sip-attack" && "totalHits" in ann.data && (
                <div style={{
                  padding: "0.75rem 1rem",
                  border: `1px solid rgba(${rgb.pink}, 0.45)`,
                  borderRadius: "0.5rem",
                  background: `rgba(${rgb.pink}, 0.06)`,
                  fontFamily: "var(--font-geist-mono), monospace",
                  fontSize: "0.8125rem",
                  lineHeight: 1.6,
                  color: "var(--t-text)",
                }}>
                  <div>
                    <strong>{(ann.data as { totalHits: number }).totalHits}</strong> SIP INVITEs from{" "}
                    <strong>{(ann.data as { uniqueIps: number }).uniqueIps}</strong> non-Telnyx IP
                    {(ann.data as { uniqueIps: number }).uniqueIps === 1 ? "" : "s"} in last 5 min.
                  </div>
                  {Array.isArray((ann.data as { topSources?: unknown }).topSources) && (
                    <div style={{ opacity: 0.85, marginTop: "0.4rem" }}>
                      Top sources: {(ann.data as { topSources: Array<{ ip: string; count: number }> }).topSources
                        .map(s => `${s.ip} (${s.count})`).join(", ")}
                    </div>
                  )}
                  <div style={{ opacity: 0.7, marginTop: "0.4rem" }}>
                    fail2ban auto-bans on 3 hits / 10min. Manual lockdown via Front Desk → System Tools → SIP Killswitch.
                  </div>
                </div>
              )}
              {ann.type === "recordings-storage" && "sizeGB" in ann.data && (
                <div style={{
                  padding: "0.75rem 1rem",
                  border: `1px solid rgba(${rgb.gold}, 0.3)`,
                  borderRadius: "0.5rem",
                  background: `rgba(${rgb.gold}, 0.04)`,
                  fontFamily: "var(--font-geist-mono), monospace",
                  fontSize: "0.8125rem",
                  lineHeight: 1.6,
                  color: "var(--t-text)",
                }}>
                  <div><strong>{(ann.data as RecordingsStorageData).sizeGB.toFixed(2)} GB</strong> across {(ann.data as RecordingsStorageData).recordingCount} call recording{(ann.data as RecordingsStorageData).recordingCount === 1 ? "" : "s"}.</div>
                  <div style={{ opacity: 0.7 }}>Threshold: {(ann.data as RecordingsStorageData).thresholdGB} GB. Recording continues — clear unneeded recordings via Front Desk → Saved.</div>
                </div>
              )}
            </AnnouncementCard>
          ))}
        </ItemList>
      )}
    </Card>
  );
}
