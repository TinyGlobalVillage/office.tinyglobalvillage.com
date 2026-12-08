"use client";

import { useState } from "react";
import { SbdmDropdownBtn, SbdmEmptyMsg, SbdmFieldGroup, SbdmFieldInput, SbdmFieldLabel, SbdmFooter, SbdmInnerInput, SbdmOptionBtn, SbdmPanel, SbdmPanelHeader, SbdmRelGroup, SbdmScrollList, SbdmSearchIcon, SbdmSearchInput, SbdmSearchWrap, SbdmSortBtn, SbdmWrap } from "./SBDM.styles";
import { Highlight } from "./shared";

// ── SBDM demo ───────────────────────────────────────────────────────────
const SBDM_OPTIONS = [
  "Argentina", "Australia", "Brazil", "Canada", "Chile", "Denmark",
  "Egypt", "France", "Germany", "Greece", "India", "Italy",
  "Japan", "Kenya", "Mexico", "Norway", "Poland", "Portugal",
  "Spain", "Sweden", "Thailand", "Turkey",
];

export function SBDMDemo() {
  const [outer, setOuter] = useState("");
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState("");
  const [asc, setAsc] = useState(true);

  const filtered = SBDM_OPTIONS
    .filter((o) => o.toLowerCase().includes((open ? inner : outer).toLowerCase()))
    .sort((a, b) => (asc ? a.localeCompare(b) : b.localeCompare(a)));

  return (
    <SbdmWrap>
      <SbdmFieldGroup>
        <SbdmFieldLabel>Email</SbdmFieldLabel>
        <SbdmFieldInput placeholder="user@example.com" readOnly />
      </SbdmFieldGroup>
      <SbdmFieldGroup>
        <SbdmFieldLabel>Tag</SbdmFieldLabel>
        <SbdmFieldInput placeholder="optional" readOnly />
      </SbdmFieldGroup>

      <SbdmRelGroup>
        <SbdmFieldLabel $active>Country</SbdmFieldLabel>
        <Highlight label="SBDM">
          <SbdmSearchWrap>
            <SbdmSearchIcon>🔍</SbdmSearchIcon>
            <SbdmSearchInput
              value={outer}
              onChange={(e) => setOuter(e.target.value)}
              placeholder="Search countries…"
            />
            <SbdmDropdownBtn
              onClick={() => setOpen((v) => !v)}
              $open={open}
              title={open ? "Close" : "Browse all"}
            >▾</SbdmDropdownBtn>
          </SbdmSearchWrap>
        </Highlight>

        {open && (
          <SbdmPanel>
            <SbdmPanelHeader>
              <SbdmInnerInput
                value={inner}
                onChange={(e) => setInner(e.target.value)}
                placeholder="Search inside…"
                autoFocus
              />
              <SbdmSortBtn
                onClick={() => setAsc((v) => !v)}
                title="Toggle sort order"
              >
                {asc ? "Z-A" : "A-Z"} ↕
              </SbdmSortBtn>
            </SbdmPanelHeader>
            <SbdmScrollList>
              {filtered.length === 0 ? (
                <SbdmEmptyMsg>No matches.</SbdmEmptyMsg>
              ) : (
                filtered.map((o) => (
                  <SbdmOptionBtn
                    key={o}
                    onClick={() => { setOuter(o); setOpen(false); setInner(""); }}
                    $active={outer === o}
                  >{o}</SbdmOptionBtn>
                ))
              )}
            </SbdmScrollList>
            <SbdmFooter>
              {filtered.length} of {SBDM_OPTIONS.length} · sorted {asc ? "A → Z" : "Z → A"}
            </SbdmFooter>
          </SbdmPanel>
        )}
      </SbdmRelGroup>
    </SbdmWrap>
  );
}
