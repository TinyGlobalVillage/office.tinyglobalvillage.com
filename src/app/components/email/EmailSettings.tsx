"use client";

import { useState, useEffect } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import NeonX from "../NeonX";
import { Backdrop, Container, Header, HeaderTitle, ScrollBody, LoadingText, SectionTitle, ToggleList, ToggleRow, ToggleInfo, ToggleName, ToggleDesc, SwitchTrack, SwitchThumb, SubLabel, AccountList, AccountBtn, RadioDot, AccountLabel, AccountEmail, ChipRow, Chip, ZoomChip, Footer, CancelBtn, SaveBtn } from "./EmailSettings.styles";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Sections = {
  mailboxPanel: boolean;
  previewPane: boolean;
  composeToolbar: boolean;
  attachmentBar: boolean;
  ccBcc: boolean;
  threadView: boolean;
};

type Display = {
  zoom: number;
  splitMode: "vertical" | "horizontal" | "fullList";
  defaultAccount: string;
};

type Settings = {
  sections: Sections;
  display: Display;
};

type AccountOption = { key: string; label: string; email: string };

type Props = {
  accounts?: AccountOption[];
  onClose: () => void;
  onSaved: (settings: Settings) => void;
};

const SECTION_LABELS: Record<keyof Sections, string> = {
  mailboxPanel: "Mailbox panel",
  previewPane: "Preview pane",
  composeToolbar: "Compose toolbar",
  attachmentBar: "Attachment bar",
  ccBcc: "Show Cc/Bcc by default",
  threadView: "Thread view",
};

const SECTION_DESCRIPTIONS: Record<keyof Sections, string> = {
  mailboxPanel: "Show the folder/mailbox sidebar",
  previewPane: "Show email reading pane alongside list",
  composeToolbar: "Show formatting toolbar in compose window",
  attachmentBar: "Show attachment preview bar in reading pane",
  ccBcc: "Show Cc and Bcc fields by default in compose",
  threadView: "Group emails by conversation thread",
};

const ZOOM_STEPS = [0.8, 0.9, 1.0, 1.1, 1.25];
const SPLIT_MODES: { value: Display["splitMode"]; label: string }[] = [
  { value: "vertical", label: "Side by side" },
  { value: "horizontal", label: "Top/bottom" },
  { value: "fullList", label: "List only" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function EmailSettings({ accounts = [], onClose, onSaved }: Props) {
  useEscapeToClose({ open: true, onClose }); // canonical focus-independent Esc (Backdrop has no click-to-close)
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/email/settings")
      .then((r) => r.json())
      .then((d: Settings) => {
        if (d?.sections && d?.display) setSettings(d);
      })
      .catch(() => {});
  }, []);

  const patchSection = (key: keyof Sections, val: boolean) => {
    if (!settings) return;
    setSettings({ ...settings, sections: { ...settings.sections, [key]: val } });
  };

  const patchDisplay = (key: keyof Display, val: Display[keyof Display]) => {
    if (!settings) return;
    setSettings({ ...settings, display: { ...settings.display, [key]: val } });
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/email/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data: Settings = await res.json();
      onSaved(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
    } finally {
      setSaving(false);
    }
  };

  return (
    <Backdrop>
      <Container>
        <Header>
          <HeaderTitle>⚙ Email Settings</HeaderTitle>
          <NeonX accent="cyan" onClick={onClose} title="Close" />
        </Header>

        <ScrollBody>
          {!settings ? (
            <LoadingText>Loading settings…</LoadingText>
          ) : (
            <>
              <section>
                <SectionTitle>Interface Sections</SectionTitle>
                <ToggleList>
                  {(Object.keys(settings.sections) as (keyof Sections)[]).map(
                    (key) => (
                      <ToggleRow key={key}>
                        <ToggleInfo>
                          <ToggleName>{SECTION_LABELS[key]}</ToggleName>
                          <ToggleDesc>{SECTION_DESCRIPTIONS[key]}</ToggleDesc>
                        </ToggleInfo>
                        <SwitchTrack
                          $on={settings.sections[key]}
                          onClick={() =>
                            patchSection(key, !settings.sections[key])
                          }
                        >
                          <SwitchThumb $on={settings.sections[key]} />
                        </SwitchTrack>
                      </ToggleRow>
                    ),
                  )}
                </ToggleList>
              </section>

              <section>
                <SectionTitle>Display</SectionTitle>

                {accounts.length > 1 && (
                  <div style={{ marginBottom: 12 }}>
                    <SubLabel>Default compose account</SubLabel>
                    <AccountList>
                      {accounts.map((a) => (
                        <AccountBtn
                          key={a.key}
                          $active={settings!.display.defaultAccount === a.key}
                          onClick={() =>
                            patchDisplay("defaultAccount", a.key)
                          }
                        >
                          <RadioDot
                            $active={
                              settings!.display.defaultAccount === a.key
                            }
                          />
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                            }}
                          >
                            <AccountLabel
                              $active={
                                settings!.display.defaultAccount === a.key
                              }
                            >
                              {a.label}
                            </AccountLabel>
                            <AccountEmail>{a.email}</AccountEmail>
                          </div>
                        </AccountBtn>
                      ))}
                    </AccountList>
                  </div>
                )}

                <div style={{ marginBottom: 12 }}>
                  <SubLabel>Reading pane</SubLabel>
                  <ChipRow>
                    {SPLIT_MODES.map(({ value, label }) => (
                      <Chip
                        key={value}
                        $active={settings.display.splitMode === value}
                        onClick={() => patchDisplay("splitMode", value)}
                      >
                        {label}
                      </Chip>
                    ))}
                  </ChipRow>
                </div>

                <div>
                  <SubLabel>Zoom</SubLabel>
                  <ChipRow>
                    {ZOOM_STEPS.map((z) => (
                      <ZoomChip
                        key={z}
                        $active={settings.display.zoom === z}
                        onClick={() => patchDisplay("zoom", z)}
                      >
                        {Math.round(z * 100)}%
                      </ZoomChip>
                    ))}
                  </ChipRow>
                </div>
              </section>
            </>
          )}
        </ScrollBody>

        <Footer>
          <CancelBtn onClick={onClose}>Cancel</CancelBtn>
          <SaveBtn
            $saved={saved}
            onClick={save}
            disabled={saving || !settings}
          >
            {saved ? "✓ Saved" : saving ? "Saving…" : "Save"}
          </SaveBtn>
        </Footer>
      </Container>
    </Backdrop>
  );
}
