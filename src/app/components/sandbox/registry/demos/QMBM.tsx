"use client";

import { useState } from "react";
import { DdmMultiSelect } from "@tgv/module-component-library/components/ui/DdmMultiSelect";
import { DdmArrow, DdmFieldLabel, DdmMenu, DdmMenuItem, DdmMutedBtn, DdmRelWrap, DdmTriggerBtn, DdmWrap, QmbmBubbleStyled, QmbmCard, QmbmCardBody, QmbmCardHeader, QmbmCardTitle, QmbmCloseBtn, QmbmFieldLabel, QmbmFieldLabelActive, QmbmFieldRow, QmbmInput, QmbmRelRow, QmbmWrap } from "./QMBM.styles";
import { Highlight } from "./shared";

// ── QMBM demo ───────────────────────────────────────────────────────────
function QMBMBubble({ highlighted, onClick }: { highlighted?: boolean; onClick: () => void }) {
  return (
    <QmbmBubbleStyled onClick={onClick} $highlighted={highlighted}>?</QmbmBubbleStyled>
  );
}

export function QMBMDemo() {
  const [open, setOpen] = useState(false);
  return (
    <QmbmWrap>
      <QmbmFieldRow>
        <QmbmFieldLabel>API Key</QmbmFieldLabel>
        <QMBMBubble onClick={() => {}} />
      </QmbmFieldRow>
      <QmbmInput placeholder="sk-…" readOnly />
      <QmbmRelRow>
        <QmbmFieldLabelActive>Webhook secret</QmbmFieldLabelActive>
        <Highlight label="QMBM">
          <QMBMBubble highlighted onClick={() => setOpen((v) => !v)} />
        </Highlight>
        {open && (
          <QmbmCard>
            <QmbmCardHeader>
              <QmbmCardTitle>Webhook secret</QmbmCardTitle>
              <QmbmCloseBtn onClick={() => setOpen(false)}>✕</QmbmCloseBtn>
            </QmbmCardHeader>
            <QmbmCardBody>
              Used to sign outbound webhook payloads. Rotate quarterly. Clients verify via HMAC-SHA256.
            </QmbmCardBody>
          </QmbmCard>
        )}
      </QmbmRelRow>
    </QmbmWrap>
  );
}

// t313 — the CBDM (Checkbox Dropdown Menu) sandbox entry: the shared DdmMultiSelect, live.
export function CBDMDemo() {
  const [vals, setVals] = useState<string[]>(["home", "about"]);
  return (
    <DdmWrap>
      <QmbmFieldRow>
        <DdmFieldLabel>Pages</DdmFieldLabel>
        <DdmMultiSelect
          values={vals}
          onChange={setVals}
          ariaLabel="Pages"
          selectAll
          options={[
            { key: "home", label: "Home" },
            { key: "about", label: "About" },
            { key: "shop", label: "Shop" },
            { key: "book", label: "Book a session" },
            { key: "blog", label: "Blog" },
          ]}
        />
      </QmbmFieldRow>
    </DdmWrap>
  );
}

export function DDMDemo() {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("Markdown");
  return (
    <DdmWrap>
      <QmbmFieldRow>
        <DdmFieldLabel>Theme</DdmFieldLabel>
        <DdmMutedBtn>Dark ▾</DdmMutedBtn>
      </QmbmFieldRow>
      <DdmRelWrap>
        <Highlight label="DDM">
          <DdmTriggerBtn onClick={() => setOpen((v) => !v)}>
            Save as: {val}
            <DdmArrow>▼</DdmArrow>
          </DdmTriggerBtn>
        </Highlight>
        {open && (
          <DdmMenu>
            {["Markdown", "JSON", "HTML", "Plain text"].map((opt) => (
              <DdmMenuItem
                key={opt}
                onClick={() => { setVal(opt); setOpen(false); }}
                $active={val === opt}
              >{opt}</DdmMenuItem>
            ))}
          </DdmMenu>
        )}
      </DdmRelWrap>
    </DdmWrap>
  );
}
