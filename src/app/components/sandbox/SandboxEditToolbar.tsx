"use client";

import { useEffect, useRef, useState } from "react";
import { rgb } from "../../theme";
import { PanelActionBtn, Spacer } from "../../styled";
import type { Draft } from "./useDraftStore";
import ComponentVersionsSyncButton from "./ComponentVersionsSyncButton";
import ComponentPicker from "./ComponentPicker";
import Tooltip from "../ui/Tooltip";
import { SaveIcon, EyeIcon, GlobeIcon, TargetIcon, DeployIcon } from "../icons";
import { IconRow, TLabel, GOLD, CYAN, PINK, Bar, ModeLabel, InfoTag, AutoSaveLabel, UndoBtn, DDMWrap, DDMMenu, DDMItemPrimary, DDMItemSecondary, PickerPanel, PickerSearchBar, PickerInput, PickerSortBtn, PickerList, PickerItem, PickerEmpty, DeployBtn, DropdownArrow, StatusMsg } from "./SandboxEditToolbar.styles";
const PINK_RGB = rgb.pink;

type Props = {
  active: Draft | null;
  autoSave: boolean;
  setAutoSave: (v: boolean) => void;
  onSave: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onResetToDeployed: () => void;
  isSaved: boolean;
  componentKey: string;
  /** Select another component to edit (same as clicking a sidebar row) — feeds the ComponentPicker. */
  onSelectKey: (key: string) => void;
  projects: { name: string }[];
  onDeploy: (opts: { targets?: string[]; preview?: boolean }) => Promise<void>;
};

// ── Component ────────────────────────────────────────────────────

export default function SandboxEditToolbar(p: Props) {
  const [deployOpen, setDeployOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerAsc, setPickerAsc] = useState(true);
  const [deploying, setDeploying] = useState<"none" | "deploy" | "preview">("none");
  const [statusMsg, setStatusMsg] = useState("");
  const ddmRef = useRef<HTMLDivElement>(null);
  const sbdmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ddmRef.current && !ddmRef.current.contains(e.target as Node)) setDeployOpen(false);
      if (sbdmRef.current && !sbdmRef.current.contains(e.target as Node)) setPickerOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDeployOpen(false); setPickerOpen(false); }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const canDeploy = p.isSaved && !!p.active;

  const runDeploy = async (opts: { targets?: string[]; preview?: boolean }) => {
    setDeploying(opts.preview ? "preview" : "deploy");
    setStatusMsg("");
    try {
      await p.onDeploy(opts);
      setStatusMsg(opts.preview ? "Preview triggered" : `Deploy triggered${opts.targets ? ` → ${opts.targets.join(", ")}` : " → all"}`);
    } catch (e: unknown) {
      setStatusMsg(`Failed: ${(e as Error).message}`);
    } finally {
      setDeploying("none");
      setTimeout(() => setStatusMsg(""), 4000);
      setDeployOpen(false);
      setPickerOpen(false);
    }
  };

  const filteredProjects = p.projects
    .filter((pr) => pr.name.toLowerCase().includes(pickerSearch.toLowerCase()))
    .slice()
    .sort((a, b) => pickerAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));

  return (
    <Bar>
      <ModeLabel><TLabel>Edit Mode</TLabel></ModeLabel>
      <ComponentPicker activeKey={p.componentKey} onSelect={p.onSelectKey} />
      {p.active && (
        <InfoTag><TLabel>· Draft #{p.active.number} · {p.isSaved ? "saved" : "unsaved"}</TLabel></InfoTag>
      )}

      <Spacer />

      <Tooltip label="Auto-save drafts" accent={PINK}>
        <AutoSaveLabel>
          <input type="checkbox" checked={p.autoSave} onChange={(e) => p.setAutoSave(e.target.checked)} />
          <TLabel>Auto-save</TLabel>
        </AutoSaveLabel>
      </Tooltip>

      <Tooltip label={p.autoSave ? "Auto-save is on" : p.isSaved ? "Already saved" : "Save draft"} accent={PINK}>
        <PanelActionBtn $color="pink" onClick={p.onSave} disabled={p.autoSave || p.isSaved}>
          <IconRow><SaveIcon size={13} /><TLabel>Save</TLabel></IconRow>
        </PanelActionBtn>
      </Tooltip>

      <Tooltip label="Undo" accent={GOLD}>
        <UndoBtn onClick={p.onUndo} disabled={!p.canUndo}>↶</UndoBtn>
      </Tooltip>
      <Tooltip label="Redo" accent={GOLD}>
        <UndoBtn onClick={p.onRedo} disabled={!p.canRedo}>↷</UndoBtn>
      </Tooltip>

      <Tooltip label="Reset draft to last-deployed code" accent={GOLD}>
        <PanelActionBtn $variant="ghost" onClick={p.onResetToDeployed} disabled={!p.active}>
          ↺ <TLabel>Reset</TLabel>
        </PanelActionBtn>
      </Tooltip>

      <ComponentVersionsSyncButton />

      <Tooltip label={canDeploy ? "Preview deploy" : "Save first"} accent={CYAN}>
        <PanelActionBtn $color="cyan" onClick={() => runDeploy({ preview: true })} disabled={!canDeploy || deploying !== "none"}>
          <IconRow><EyeIcon size={13} /><TLabel>Preview</TLabel></IconRow>
        </PanelActionBtn>
      </Tooltip>

      <DDMWrap ref={ddmRef}>
        <Tooltip label={canDeploy ? "Deploy" : "Save first"} accent={GOLD}>
          <DeployBtn
            $color="gold"
            onClick={() => setDeployOpen((v) => !v)}
            disabled={!canDeploy || deploying !== "none"}
          >
            <IconRow><DeployIcon size={13} /><TLabel>{deploying === "deploy" ? "Deploying…" : "Deploy"}</TLabel></IconRow>
            <DropdownArrow>▾</DropdownArrow>
          </DeployBtn>
        </Tooltip>

        {deployOpen && (
          <DDMMenu>
            <DDMItemPrimary onClick={() => runDeploy({})}>
              <IconRow><GlobeIcon size={13} />Deploy for All</IconRow>
            </DDMItemPrimary>
            <DDMItemSecondary onClick={() => { setPickerOpen(true); setDeployOpen(false); }}>
              <IconRow><TargetIcon size={13} />Deploy to…</IconRow>
            </DDMItemSecondary>
          </DDMMenu>
        )}
      </DDMWrap>

      {pickerOpen && (
        <PickerPanel ref={sbdmRef}>
          <PickerSearchBar>
            <PickerInput
              autoFocus
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder="Search projects…"
            />
            <PickerSortBtn onClick={() => setPickerAsc((v) => !v)}>
              {pickerAsc ? "Z-A" : "A-Z"}
            </PickerSortBtn>
          </PickerSearchBar>
          <PickerList>
            {filteredProjects.length === 0 ? (
              <PickerEmpty>No matches</PickerEmpty>
            ) : filteredProjects.map((pr) => (
              <PickerItem key={pr.name} onClick={() => runDeploy({ targets: [pr.name] })}>
                {pr.name}
              </PickerItem>
            ))}
          </PickerList>
        </PickerPanel>
      )}

      {statusMsg && <StatusMsg>{statusMsg}</StatusMsg>}
    </Bar>
  );
}
