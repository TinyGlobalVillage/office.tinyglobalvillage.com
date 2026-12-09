"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { colors } from "../../theme";
import TopNav from "../../components/TopNav";
import SandboxIcon from "../../components/sandbox/SandboxIcon";
import SandboxModal from "../../components/sandbox/SandboxModal";
import EditorTerminalDock from "../../components/EditorTerminalDock";
import { EditorFrame, EditorRow, SidebarWrap, SidebarHeader, SidebarLabel, ProjectSelect, BuildBtn, SandboxBtn, TreeScroll, TreeItemBtn, TreeIcon, TreeName, TreeSize, EditorArea, TabBar, Tab, TabIcon, TabName, TabDirty, TabClose, StatusBar, StatusPath, StatusLang, PrettierBtn, SaveStatus, EditorEmpty, EditorEmptyIcon, EditorEmptyLabel, EditorEmptyHint, EditorLoading, BuildOverlay, BuildWrap, BuildHeader, BuildDot, BuildTitle, BuildCloseBtn, BuildLog, BuildLine } from "./page.styles";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

const CLIENT_ROOT = "/srv/refusion-core/clients";

/* ── Types ─────────────────────────────────────────────────────── */

type DirEntry = { name: string; path: string; isDir: boolean; size: number };
type TreeNode = DirEntry & { children?: TreeNode[]; expanded?: boolean };
type Project = { name: string; pm2Status?: string };

/* ── Helpers ────────────────────────────────────────────────────── */

function extToLang(ext: string): string {
  const map: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
    json: "json", md: "markdown", css: "css", scss: "scss",
    html: "html", sh: "shell", bash: "shell", env: "shell",
    sql: "sql", yaml: "yaml", yml: "yaml", toml: "ini", txt: "plaintext",
    py: "python", rs: "rust", go: "go", rb: "ruby",
  };
  return map[ext] ?? "plaintext";
}

function fmtBytes(b: number) {
  if (b < 1024) return `${b}B`;
  if (b < 1048576) return `${(b / 1024).toFixed(0)}KB`;
  return `${(b / 1048576).toFixed(1)}MB`;
}

function getFileIcon(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const icons: Record<string, string> = {
    tsx: "⚛", ts: "𝑡𝑠", jsx: "⚛", js: "𝑗𝑠",
    json: "{}", css: "⌁", scss: "⌁", md: "✎",
    html: "<>", sh: "$", env: "⚙", sql: "⊞",
    png: "🖼", jpg: "🖼", jpeg: "🖼", svg: "⬡", gif: "🖼",
    mp4: "🎬", webm: "🎬", pdf: "📄",
    lock: "🔒", gitignore: "◌",
  };
  return icons[ext] ?? "·";
}

/* ── Tree item component ───────────────────────────────────────── */

function TreeItem({
  node,
  depth,
  selectedPath,
  onSelect,
  onToggle,
}: {
  node: TreeNode;
  depth: number;
  selectedPath: string | null;
  onSelect: (node: TreeNode) => void;
  onToggle: (node: TreeNode) => void;
}) {
  const isSelected = !node.isDir && selectedPath === node.path;
  const icon = node.isDir ? (node.expanded ? "▾" : "▸") : getFileIcon(node.name);

  return (
    <>
      <TreeItemBtn
        $depth={depth}
        $selected={isSelected}
        $isDir={node.isDir}
        onClick={() => (node.isDir ? onToggle(node) : onSelect(node))}
      >
        <TreeIcon $isDir={node.isDir}>{icon}</TreeIcon>
        <TreeName>{node.name}</TreeName>
        {!node.isDir && node.size > 0 && <TreeSize>{fmtBytes(node.size)}</TreeSize>}
      </TreeItemBtn>
      {node.isDir &&
        node.expanded &&
        node.children?.map((child) => (
          <TreeItem
            key={child.path}
            node={child}
            depth={depth + 1}
            selectedPath={selectedPath}
            onSelect={onSelect}
            onToggle={onToggle}
          />
        ))}
    </>
  );
}

/* ── Build panel component ─────────────────────────────────────── */

function BuildPanel({
  project,
  onClose,
}: {
  project: string;
  onClose: () => void;
}) {
  const [lines, setLines] = useState<string[]>([`[build] Connecting to build stream for ${project}2026`]);
  const [done, setDone] = useState(false);
  const [success, setSuccess] = useState<boolean | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/editor/build", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ project }),
          signal: ctrl.signal,
        });
        const reader = res.body!.getReader();
        const dec = new TextDecoder();
        let buf = "";
        while (true) {
          const { done: d, value } = await reader.read();
          if (d) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split("\n\n");
          buf = parts.pop() ?? "";
          for (const part of parts) {
            const dataLine = part.split("\n").find((l) => l.startsWith("data: "));
            const evtLine = part.split("\n").find((l) => l.startsWith("event: "));
            if (evtLine?.includes("done")) {
              const payload = JSON.parse(dataLine?.replace("data: ", "") ?? "{}");
              setDone(true);
              setSuccess(payload.ok);
            } else if (dataLine) {
              const text = JSON.parse(dataLine.replace("data: ", ""));
              setLines((prev) => [...prev, text]);
            }
          }
        }
      } catch (e: unknown) {
        if ((e as Error)?.name !== "AbortError") {
          setLines((prev) => [...prev, "[error] Stream disconnected"]);
          setDone(true);
          setSuccess(false);
        }
      }
    })();
    return () => ctrl.abort();
  }, [project]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const titleColor = done ? (success ? "#00dc64" : colors.red) : colors.gold;

  return (
    <BuildOverlay>
      <BuildWrap $done={done} $success={success}>
        <BuildHeader>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {!done && <BuildDot $color={colors.gold} $pulse />}
            {done && success && <BuildDot $color="#00dc64" />}
            {done && !success && <BuildDot $color={colors.red} />}
            <BuildTitle $color={titleColor}>
              {done
                ? success
                  ? "✓ Build & deploy complete"
                  : "✗ Build failed"
                : `Building ${project}2026`}
            </BuildTitle>
          </div>
          {done && <BuildCloseBtn onClick={onClose}>✕ Close</BuildCloseBtn>}
        </BuildHeader>
        <BuildLog>
          {lines.map((l, i) => {
            const isErr = l.includes("✗") || l.includes("[stderr]") || l.includes("error");
            const isOk = l.includes("✓");
            return <BuildLine key={i} $isErr={isErr} $isOk={isOk}>{l}</BuildLine>;
          })}
          <div ref={endRef} />
        </BuildLog>
      </BuildWrap>
    </BuildOverlay>
  );
}

/* ── Main editor page ──────────────────────────────────────────── */

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorPageInner />
    </Suspense>
  );
}

function EditorPageInner() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [tabContents, setTabContents] = useState<Record<string, string>>({});
  const [dirtyTabs, setDirtyTabs] = useState<Set<string>>(new Set());
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [showBuild, setShowBuild] = useState(false);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [formatting, setFormatting] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchParams = useSearchParams();
  const requestedProject = searchParams?.get("project") ?? null;
  const embedded = searchParams?.get("embedded") === "1";

  useEffect(() => {
    if (!embedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "tgv-modal-close" }, "*");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [embedded]);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d: Project[]) => {
        setProjects(d);
        if (d.length) {
          const match = requestedProject && d.find((p) => p.name === requestedProject);
          setActiveProject(match ? match.name : d[0].name);
        }
      })
      .catch(() => {});
  }, [requestedProject]);

  useEffect(() => {
    if (!activeProject) return;
    const dir = `${CLIENT_ROOT}/${activeProject}`;
    fetch(`/api/editor/tree?path=${encodeURIComponent(dir)}`)
      .then((r) => r.json())
      .then((d: { entries: DirEntry[] }) => {
        setTree(d.entries.map((e) => ({ ...e, expanded: false, children: undefined })));
      })
      .catch(() => {});
    setSelectedFile(null);
    setOpenTabs([]);
    setTabContents({});
    setDirtyTabs(new Set());
  }, [activeProject]);

  const toggleDir = useCallback(async (node: TreeNode) => {
    if (!node.isDir) return;

    const updateNode = (nodes: TreeNode[], targetPath: string): TreeNode[] =>
      nodes.map((n) => {
        if (n.path === targetPath) {
          if (n.expanded) return { ...n, expanded: false };
          return { ...n, expanded: true };
        }
        if (n.children) return { ...n, children: updateNode(n.children, targetPath) };
        return n;
      });

    const hasChildren = (nodes: TreeNode[], p: string): boolean => {
      for (const n of nodes) {
        if (n.path === p) return !!n.children;
        if (n.children) { if (hasChildren(n.children, p)) return true; }
      }
      return false;
    };

    if (!hasChildren(tree, node.path)) {
      const res = await fetch(`/api/editor/tree?path=${encodeURIComponent(node.path)}`);
      const d = await res.json();
      const children: TreeNode[] = (d.entries ?? []).map((e: DirEntry) => ({ ...e, expanded: false }));
      const attachChildren = (nodes: TreeNode[]): TreeNode[] =>
        nodes.map((n) => {
          if (n.path === node.path) return { ...n, expanded: true, children };
          if (n.children) return { ...n, children: attachChildren(n.children) };
          return n;
        });
      setTree((t) => attachChildren(t));
    } else {
      setTree((t) => updateNode(t, node.path));
    }
  }, [tree]);

  const openFile = useCallback(async (node: TreeNode) => {
    if (node.isDir) return;
    setSelectedFile(node.path);
    if (tabContents[node.path] !== undefined) return;

    setLoadingFile(true);
    try {
      const res = await fetch(`/api/editor/file?path=${encodeURIComponent(node.path)}`);
      const d = await res.json();
      if (d.content !== undefined) {
        setTabContents((prev) => ({ ...prev, [node.path]: d.content }));
        setOpenTabs((prev) => prev.includes(node.path) ? prev : [...prev, node.path]);
      }
    } finally {
      setLoadingFile(false);
    }
  }, [tabContents]);

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (!selectedFile || value === undefined) return;
    setTabContents((prev) => ({ ...prev, [selectedFile]: value }));
    setDirtyTabs((prev) => new Set(prev).add(selectedFile));
    setSaveStatus("unsaved");

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaveStatus("saving");
      try {
        await fetch("/api/editor/file", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: selectedFile, content: value }),
        });
        setDirtyTabs((prev) => {
          const next = new Set(prev);
          next.delete(selectedFile);
          return next;
        });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("unsaved");
      }
    }, 1200);
  }, [selectedFile]);

  const formatWithPrettier = useCallback(async () => {
    if (!selectedFile || !tabContents[selectedFile] || formatting) return;
    setFormatting(true);
    try {
      const ext = selectedFile.split(".").pop() ?? "";
      const parserMap: Record<string, string> = {
        ts: "typescript", tsx: "typescript", js: "babel", jsx: "babel",
        json: "json", css: "css", scss: "css", html: "html", md: "markdown",
      };
      const parser = parserMap[ext];
      if (!parser) { setFormatting(false); return; }

      const [{ default: prettier }, { default: prettierTs }, { default: prettierBabel }, { default: prettierEstree }, { default: prettierCss }, { default: prettierHtml }, { default: prettierMarkdown }] = await Promise.all([
        import("prettier/standalone"),
        import("prettier/plugins/typescript"),
        import("prettier/plugins/babel"),
        import("prettier/plugins/estree"),
        import("prettier/plugins/postcss"),
        import("prettier/plugins/html"),
        import("prettier/plugins/markdown"),
      ]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const plugins: any[] = [prettierEstree];
      if (parser === "typescript") plugins.push(prettierTs, prettierBabel);
      else if (parser === "babel") plugins.push(prettierBabel);
      else if (parser === "css") plugins.push(prettierCss);
      else if (parser === "html") plugins.push(prettierHtml);
      else if (parser === "markdown") plugins.push(prettierMarkdown);

      const formatted = await prettier.format(tabContents[selectedFile], {
        parser,
        plugins,
        printWidth: 100,
        singleQuote: false,
        trailingComma: "es5",
        semi: true,
        tabWidth: 2,
      });

      if (editorRef.current) {
        const model = editorRef.current.getModel();
        if (model) {
          model.pushEditOperations([], [{
            range: model.getFullModelRange(),
            text: formatted,
          }], () => null);
          editorRef.current.focus();
        }
      } else {
        handleEditorChange(formatted);
      }
    } catch (err) {
      console.error("Prettier error:", err);
    } finally {
      setFormatting(false);
    }
  }, [selectedFile, tabContents, formatting, handleEditorChange]);

  const closeTab = useCallback((fp: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenTabs((prev) => {
      const next = prev.filter((t) => t !== fp);
      if (selectedFile === fp) setSelectedFile(next[next.length - 1] ?? null);
      return next;
    });
    setTabContents((prev) => { const n = { ...prev }; delete n[fp]; return n; });
    setDirtyTabs((prev) => { const n = new Set(prev); n.delete(fp); return n; });
  }, [selectedFile]);

  const currentContent = selectedFile ? tabContents[selectedFile] ?? "" : "";
  const currentExt = selectedFile ? selectedFile.split(".").pop() ?? "" : "";
  const currentLang = extToLang(currentExt);
  const fileName = selectedFile ? selectedFile.split("/").pop() : null;

  return (
    <>
      <TopNav />
      {showBuild && activeProject && (
        <BuildPanel project={activeProject} onClose={() => setShowBuild(false)} />
      )}
      {sandboxOpen && <SandboxModal onClose={() => setSandboxOpen(false)} urlSync={false} />}

      <EditorTerminalDock project={activeProject} />

      <EditorFrame>
        <EditorRow>
          {/* Sidebar */}
          <SidebarWrap>
            <SidebarHeader>
              <SidebarLabel>Project</SidebarLabel>
              <ProjectSelect
                value={activeProject ?? ""}
                onChange={(e) => setActiveProject(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </ProjectSelect>
              {activeProject && (
                <BuildBtn onClick={() => setShowBuild(true)}>
                  ▶ Rebuild &amp; Deploy
                </BuildBtn>
              )}
              <SandboxBtn
                onClick={() => setSandboxOpen(true)}
                title="Component reference library"
              >
                <SandboxIcon size={14} color={colors.pink} />
                Sandbox
              </SandboxBtn>
            </SidebarHeader>

            <TreeScroll>
              {tree.map((node) => (
                <TreeItem
                  key={node.path}
                  node={node}
                  depth={0}
                  selectedPath={selectedFile}
                  onSelect={openFile}
                  onToggle={toggleDir}
                />
              ))}
            </TreeScroll>
          </SidebarWrap>

          {/* Editor area */}
          <EditorArea>
            {openTabs.length > 0 && (
              <TabBar>
                {openTabs.map((fp) => {
                  const name = fp.split("/").pop() ?? fp;
                  const isActive = fp === selectedFile;
                  const isDirty = dirtyTabs.has(fp);
                  return (
                    <Tab key={fp} $active={isActive} onClick={() => setSelectedFile(fp)}>
                      <TabIcon>{getFileIcon(name)}</TabIcon>
                      <TabName>{name}</TabName>
                      {isDirty && <TabDirty>●</TabDirty>}
                      <TabClose onClick={(e) => closeTab(fp, e)} title="Close tab">
                        ×
                      </TabClose>
                    </Tab>
                  );
                })}
              </TabBar>
            )}

            {selectedFile && (
              <StatusBar>
                <StatusPath>{selectedFile.replace(CLIENT_ROOT + "/", "")}</StatusPath>
                <StatusLang>{currentLang}</StatusLang>
                {["ts", "tsx", "js", "jsx", "json", "css", "scss", "html", "md"].includes(currentExt) && (
                  <PrettierBtn
                    onClick={formatWithPrettier}
                    disabled={formatting}
                    title="Format with Prettier (Shift+Alt+F)"
                  >
                    {formatting ? "↻" : "✦"} Prettier
                  </PrettierBtn>
                )}
                <SaveStatus $status={saveStatus}>
                  {saveStatus === "saved" ? "✓ Saved" : saveStatus === "saving" ? "↻ Saving2026" : "● Unsaved"}
                </SaveStatus>
              </StatusBar>
            )}

            <div style={{ flex: 1, overflow: "hidden" }}>
              {loadingFile ? (
                <EditorLoading>Loading2026</EditorLoading>
              ) : selectedFile ? (
                <MonacoEditor
                  key={selectedFile}
                  height="100%"
                  language={currentLang}
                  value={currentContent}
                  onChange={handleEditorChange}
                  onMount={(editor, monaco) => {
                    editorRef.current = editor;
                    editor.addCommand(
                      monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF,
                      () => formatWithPrettier()
                    );
                  }}
                  theme="vs-dark"
                  options={{
                    fontSize: 13,
                    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                    minimap: { enabled: true },
                    wordWrap: "on",
                    lineNumbers: "on",
                    renderLineHighlight: "line",
                    scrollBeyondLastLine: false,
                    tabSize: 2,
                    insertSpaces: true,
                    formatOnPaste: false,
                    smoothScrolling: true,
                    cursorSmoothCaretAnimation: "on",
                    bracketPairColorization: { enabled: true },
                    padding: { top: 12 },
                  }}
                />
              ) : (
                <EditorEmpty>
                  <EditorEmptyIcon>✎</EditorEmptyIcon>
                  <EditorEmptyLabel>Select a file to edit</EditorEmptyLabel>
                  <EditorEmptyHint>Changes auto-save after 1.2s of inactivity</EditorEmptyHint>
                </EditorEmpty>
              )}
            </div>
          </EditorArea>
        </EditorRow>
      </EditorFrame>
    </>
  );
}
