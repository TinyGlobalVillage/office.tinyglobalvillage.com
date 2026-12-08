"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { PanelIconBtn } from "../styled";
import NeonX from "./NeonX";
import { Backdrop, Panel, Header, ProjectSelect, UrlBar, LockIcon, IframeWrap, EmptyState, EmptyIcon, EmptyText, QuickLink, LinkBtn } from "./PreviewDrawer.styles";

// ── Context ──────────────────────────────────────────────────────
type PreviewCtx = {
  isOpen: boolean;
  domain: string | null;
  openPreview: (domain: string) => void;
  closePreview: () => void;
  togglePreview: () => void;
};

const Ctx = createContext<PreviewCtx | null>(null);

export function usePreview() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePreview must be inside PreviewProvider");
  return ctx;
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [domain, setDomain] = useState<string | null>(null);

  const openPreview = useCallback((d: string) => {
    // Embedded iframe (DashboardPageModal): forward to host, which owns the
    // actual PreviewDrawer — see ClientShell embedded branch.
    if (typeof window !== "undefined" && window.parent !== window) {
      try {
        window.parent.postMessage(
          { type: "tgv-open-preview", domain: d },
          window.location.origin,
        );
        return;
      } catch {
        // fall through to local state if postMessage fails
      }
    }
    setDomain(d);
    setIsOpen(true);
  }, []);

  return (
    <Ctx.Provider
      value={{
        isOpen,
        domain,
        openPreview,
        closePreview: () => setIsOpen(false),
        togglePreview: () => setIsOpen((p) => !p),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

// ── Drawer component ─────────────────────────────────────────────
type Project = { name: string; port: string | null; url: string };

export default function PreviewDrawer() {
  const { isOpen, domain, openPreview, closePreview } = usePreview();
  const [projects, setProjects] = useState<Project[]>([]);
  const [iframeKey, setIframeKey] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data: unknown) => {
        // A 4xx/5xx from this route answers with `{ error }`, not a list — and
        // this drawer mounts in ClientShell, so assigning that object and then
        // calling .map() took the WHOLE dashboard down with a runtime
        // TypeError. An unusable project picker is the correct failure here.
        setProjects(Array.isArray(data) ? (data as Project[]) : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentUrl = domain ? `https://${domain}` : null;

  useEscapeToClose({ open: isOpen, onClose: closePreview });

  return (
    <>
      {isOpen && <Backdrop onClick={closePreview} />}

      <Panel
        style={{
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
        }}
      >
        <Header>
          <NeonX accent="pink" onClick={closePreview} title="Close preview" />

          <ProjectSelect
            value={domain ?? ""}
            onChange={(e) => openPreview(e.target.value)}
            disabled={loading}
          >
            <option value="">— select project —</option>
            {projects.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
                {p.port ? ` :${p.port}` : ""}
              </option>
            ))}
          </ProjectSelect>

          <PanelIconBtn onClick={() => setIframeKey((k) => k + 1)} title="Reload preview">
            ↺
          </PanelIconBtn>

          {currentUrl && (
            <LinkBtn href={currentUrl} target="_blank" rel="noopener noreferrer" title="Open in new tab">
              ↗
            </LinkBtn>
          )}
        </Header>

        {currentUrl && (
          <UrlBar>
            <LockIcon>🔒</LockIcon>&nbsp;{currentUrl}
          </UrlBar>
        )}

        <IframeWrap>
          {currentUrl ? (
            <iframe
              key={iframeKey}
              src={currentUrl}
              title={`Preview: ${domain}`}
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
          ) : (
            <EmptyState>
              <EmptyIcon>🌐</EmptyIcon>
              <EmptyText>Select a project to preview</EmptyText>
              {!loading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem" }}>
                  {projects.slice(0, 6).map((p) => (
                    <QuickLink key={p.name} onClick={() => openPreview(p.name)}>
                      {p.name}
                    </QuickLink>
                  ))}
                </div>
              )}
            </EmptyState>
          )}
        </IframeWrap>
      </Panel>
    </>
  );
}
