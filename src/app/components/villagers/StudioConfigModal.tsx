"use client";

// StudioConfigModal - the gear-gated config for the Villagers "Page Editor" tile
// (Phase C). Per the "all settings behind a gear" convention. Persists to
// localStorage (tgv-studio-cfg); StudioModal reads it to build the iframe URL.
// Landing slug, language, and the tgv.com base URL are configurable so the same
// tile can point at prod / a staging Village without a code change.

import { useEffect, useState } from "react";
import { Overlay, Panel, Title, Field, Label, Input, Actions, Saved, Btn, BtnGhost } from "./StudioConfigModal.styles";

const TGV_BASE =
  process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com";

export default function StudioConfigModal({ onClose }: { onClose: () => void }) {
  const [slug, setSlug] = useState("home");
  const [lang, setLang] = useState("en");
  const [base, setBase] = useState(TGV_BASE);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("tgv-studio-cfg");
      if (raw) {
        const c = JSON.parse(raw);
        if (typeof c.slug === "string") setSlug(c.slug);
        if (typeof c.lang === "string") setLang(c.lang);
        if (typeof c.base === "string") setBase(c.base);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const save = () => {
    const cfg = {
      slug: slug.trim() || "home",
      lang: lang.trim() || "en",
      base: base.trim() || TGV_BASE,
    };
    try {
      localStorage.setItem("tgv-studio-cfg", JSON.stringify(cfg));
    } catch {
      /* ignore */
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <Overlay onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <Title>Page Editor - Studio settings</Title>
        <Field>
          <Label>Landing slug</Label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="home" />
        </Field>
        <Field>
          <Label>Language</Label>
          <Input value={lang} onChange={(e) => setLang(e.target.value)} placeholder="en" />
        </Field>
        <Field>
          <Label>Village base URL</Label>
          <Input value={base} onChange={(e) => setBase(e.target.value)} placeholder={TGV_BASE} />
        </Field>
        <Actions>
          {saved && <Saved>Saved</Saved>}
          <Btn type="button" onClick={save}>
            Save settings
          </Btn>
          <BtnGhost type="button" onClick={onClose}>
            Close
          </BtnGhost>
        </Actions>
      </Panel>
    </Overlay>
  );
}
