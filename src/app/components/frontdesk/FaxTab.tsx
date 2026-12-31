"use client";

// Front Desk → Fax (Gio 2026-12-30). Send a PDF as a fax and see what became of it.
// Pick the PDF from this computer or from your own TGV storage, type the fax number (or a
// contact's name), add a cover page if wanted, send. Sending only. Each page costs TGV money, so the
// day's pages are capped; staff change the cap in Utils → System Hardening → Fax limits.
// Talks to /api/frontdesk/fax (+ /files for your stored PDFs, /api/frontdesk/contacts for the lookup).

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Tooltip from "../ui/Tooltip";
import NeonLineDDM from "./NeonLineDDM";
import { AttachIcon, CancelIcon, StorageIcon, SendIcon } from "../icons";
import { formatPhoneDisplay, formatPhoneInput, nextRawFromDisplayEdit, stripPhoneFormatting } from "../../../lib/frontdesk/phoneFormat";
import type { Contact } from "../../../lib/frontdesk/types";
import { faxReasonWords } from "../../../lib/frontdesk/fax/words";
import { Wrap, SectionHead, Card, Line, Label, Input, Note, Validity, Btn, Picked, List, ListRow, Faint, Muted, Callout, Pill, Row, PeerLine, SubLine, Empty, Hidden, Progress, type FaxTone } from "./FaxTab.styles";

type Fax = {
  id: string; sentBy: string; fromE164: string; toE164: string; toName: string | null; filename: string; pages: number; hasCover: boolean;
  status: "queued" | "sending" | "delivered" | "failed"; failureReason: string | null; pagesSent: number | null; createdAt: string; canResend?: boolean; progress?: { fraction: number; minutes: number } | null;
};
type State = {
  ready: boolean; why: string | null; usedToday: number; pagePriceUsd: number | null; faxes: Fax[];
  settings: { enabled: boolean; pagesPerDay: number; maxPagesPerFax: number } | null;
  numbers: Array<{ e164: string; label: string }>;
};
type GalleryPdf = { id: string; name: string; bytes: number; at: string };
type Doc = { kind: "upload"; file: File } | { kind: "storage"; id: string; name: string };

const STATUS: Record<Fax["status"], { label: string; tone: FaxTone }> = {
  queued: { label: "Queued", tone: "warn" }, sending: { label: "Sending", tone: "info" },
  delivered: { label: "Delivered", tone: "ok" }, failed: { label: "Failed", tone: "bad" },
};
const toE164 = (raw: string): string | null => {
  const d = stripPhoneFormatting(raw).replace(/[*#]/g, "");
  if (d.startsWith("+")) return /^\+[1-9]\d{6,14}$/.test(d) ? d : null;
  if (/^\d{10}$/.test(d)) return `+1${d}`;
  if (/^1\d{10}$/.test(d)) return `+${d}`;
  return null;
};
const bytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const when = (t: string) => new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function FaxTab() {
  const [state, setState] = useState<State | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [to, setTo] = useState("");           // raw digits, or a name while looking a contact up
  const [toName, setToName] = useState("");
  const [nameFromContact, setNameFromContact] = useState(false);
  const [from, setFrom] = useState<string | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [cover, setCover] = useState(false);
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ tone: FaxTone; text: string } | null>(null);
  const [browsing, setBrowsing] = useState(false);
  const [gallery, setGallery] = useState<GalleryPdf[] | null>(null);
  const [galleryQ, setGalleryQ] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/frontdesk/fax", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setState(j as State); setLoadErr(null);
    } catch (e) { setLoadErr(e instanceof Error ? e.message : String(e)); }
  }, []);
  const moving = !!state?.faxes.some((f) => f.status === "queued" || f.status === "sending");
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { const t = setInterval(() => void refresh(), moving ? 5_000 : 30_000); return () => clearInterval(t); }, [refresh, moving]);

  // A name in the To field looks the contact up; a number is taken as typed.
  const looksLikeName = /[a-z]/i.test(to);
  useEffect(() => {
    if (!looksLikeName || to.trim().length < 2) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/frontdesk/contacts?search=${encodeURIComponent(to.trim())}`, { signal: ctl.signal })
        .then((r) => r.json()).then((j) => setContacts(((j.contacts ?? []) as Contact[]).filter((c) => c.phone).slice(0, 6))).catch(() => {});
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [to, looksLikeName]);

  useEffect(() => {
    if (!browsing) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/frontdesk/fax/files?q=${encodeURIComponent(galleryQ.trim())}`, { signal: ctl.signal })
        .then((r) => r.json()).then((j) => setGallery((j.files ?? []) as GalleryPdf[])).catch(() => {});
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [browsing, galleryQ]);

  const e164 = useMemo(() => (looksLikeName ? null : toE164(to)), [to, looksLikeName]);
  const left = state?.settings ? Math.max(0, state.settings.pagesPerDay - state.usedToday) : 0;
  const canSend = !!state?.ready && !!state.settings?.enabled && !!e164 && !!doc && !busy;

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) { setFlash({ tone: "bad", text: "Only PDF files can be faxed." }); return; }
    if (f.size > 20 * 1024 * 1024) { setFlash({ tone: "bad", text: "That file is over 20 MB." }); return; }
    setDoc({ kind: "upload", file: f }); setBrowsing(false); setFlash(null);
  };

  const send = async () => {
    if (!canSend || !doc || !e164) return;
    setBusy(true); setFlash(null);
    try {
      const fd = new FormData();
      fd.set("to", e164);
      if (toName.trim()) fd.set("toName", toName.trim());
      if (from) fd.set("from", from);
      if (doc.kind === "upload") fd.set("file", doc.file, doc.file.name); else fd.set("storageFileId", doc.id);
      if (cover) { fd.set("cover", "1"); fd.set("coverSubject", subject); fd.set("coverNote", note); }
      const r = await fetch("/api/frontdesk/fax", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setFlash({ tone: "ok", text: `On its way to ${formatPhoneDisplay(e164)}: ${j.fax?.pages ?? "?"} page${j.fax?.pages === 1 ? "" : "s"}. Its progress shows below.` });
      setDoc(null); setTo(""); setToName(""); setSubject(""); setNote(""); setCover(false);
    } catch (e) { setFlash({ tone: "bad", text: e instanceof Error ? e.message : String(e) }); }
    finally { setBusy(false); void refresh(); }
  };

  // A failed fax again as it was: same number, name, pages and cover, from the copy kept for a day.
  const [resending, setResending] = useState<string | null>(null);
  const resend = async (f: Fax) => {
    if (resending) return;
    setResending(f.id); setFlash(null);
    try {
      const fd = new FormData();
      fd.set("resendId", f.id);
      const r = await fetch("/api/frontdesk/fax", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setFlash({ tone: "ok", text: `Sending it again to ${formatPhoneDisplay(f.toE164)}. Its progress shows below.` });
    } catch (e) { setFlash({ tone: "bad", text: e instanceof Error ? e.message : String(e) }); }
    finally { setResending(null); void refresh(); }
  };

  // No kept file (it was delivered, or the day is over): put the number and name back in the form,
  // so only the PDF has to be chosen again.
  const again = (f: Fax) => {
    setTo(f.toE164.startsWith("+1") ? f.toE164.slice(2) : f.toE164); setToName(f.toName ?? ""); setNameFromContact(false);
    setFlash({ tone: "info", text: "The number and name are filled in. Choose the PDF and send." });
  };
  // Clear one finished fax, or all of them, from this list. The record is kept.
  const archive = async (id: string | "all") => {
    try {
      const fd = new FormData();
      fd.set("archive", id);
      const r = await fetch("/api/frontdesk/fax", { method: "POST", body: fd });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`);
    } catch (e) { setFlash({ tone: "bad", text: e instanceof Error ? e.message : String(e) }); }
    finally { void refresh(); }
  };
  const finished = (f: Fax) => f.status === "delivered" || f.status === "failed";

  const price = state?.pagePriceUsd;
  return (
    <Wrap>
      <SectionHead>Send a fax</SectionHead>
      {loadErr && <Callout $tone="bad">{loadErr}</Callout>}
      {state && !state.ready && <Callout $tone="warn">{state.why ?? "Fax is not available right now."}</Callout>}
      {state?.settings && !state.settings.enabled && <Callout $tone="warn">Fax sending is switched off (Utils → System Hardening → Fax limits).</Callout>}
      {flash && <Callout $tone={flash.tone}>{flash.text}</Callout>}

      <Card>
        <Line>
          <Label htmlFor="fax-to">To</Label>
          <Input
            id="fax-to" $mono={!looksLikeName} inputMode="text" autoComplete="off" placeholder="Fax number, or a contact's name"
            value={looksLikeName ? to : formatPhoneInput(to)}
            onChange={(e) => {
              const v = e.target.value;
              setTo(/[a-z]/i.test(v) ? v.slice(0, 60) : nextRawFromDisplayEdit(/[a-z]/i.test(to) ? "" : to, v));
              // a name filled in from a contact belongs to that contact's number
              if (nameFromContact) { setToName(""); setNameFromContact(false); }
            }}
          />
          {to.trim() !== "" && <Validity $ok={!!e164}>{looksLikeName ? "pick a contact" : e164 ?? "not a full number"}</Validity>}
        </Line>
        {looksLikeName && to.trim().length >= 2 && contacts.length > 0 && (
          <List>
            {contacts.map((c) => (
              <ListRow key={c.id} type="button" onClick={() => { setTo(c.phone ?? ""); setToName(c.company ? `${c.name}, ${c.company}` : c.name); setNameFromContact(true); setContacts([]); }}>
                <span>{c.name}{c.company ? ` · ${c.company}` : ""}</span><Faint>{formatPhoneDisplay(c.phone)}</Faint>
              </ListRow>
            ))}
          </List>
        )}
        <Line>
          <Label htmlFor="fax-name">Name</Label>
          <Input id="fax-name" placeholder="Who it is for (optional)" maxLength={120} value={toName} onChange={(e) => { setToName(e.target.value); setNameFromContact(false); }} />
        </Line>
        {(state?.numbers.length ?? 0) > 1 && (
          <Line>
            <Label as="span">From</Label>
            <div style={{ flex: 1, minWidth: "9rem" }}>
              <NeonLineDDM
                title="Number the fax is sent from"
                value={from ?? state!.numbers[0].e164}
                onChange={(id) => setFrom(id === state!.numbers[0].e164 ? null : id)}
                options={state!.numbers.map((n) => ({ id: n.e164, label: n.label, sublabel: formatPhoneDisplay(n.e164) }))}
              />
            </div>
          </Line>
        )}

        <Line>
          <Label as="span">PDF</Label>
          {doc ? (
            <Picked>
              <span>{doc.kind === "upload" ? doc.file.name : doc.name}</span>
              {doc.kind === "upload" && <Faint>{bytes(doc.file.size)}</Faint>}
              <Tooltip label="Remove the file"><Btn type="button" aria-label="Remove the file" onClick={() => setDoc(null)}><CancelIcon size={12} /></Btn></Tooltip>
            </Picked>
          ) : (
            <>
              <Tooltip label="From this computer"><Btn type="button" onClick={() => fileRef.current?.click()}><AttachIcon size={14} /> Choose a PDF</Btn></Tooltip>
              <Tooltip label="From your TGV files"><Btn type="button" $on={browsing} onClick={() => setBrowsing((b) => !b)}><StorageIcon size={14} /> From TGV storage</Btn></Tooltip>
            </>
          )}
          <Hidden ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
        </Line>
        {browsing && !doc && (
          <>
            <Input placeholder="Search your PDFs" value={galleryQ} onChange={(e) => setGalleryQ(e.target.value)} />
            {gallery === null ? <Muted>Loading…</Muted> : gallery.length === 0 ? <Muted>No PDFs found in your TGV storage.</Muted> : (
              <List>
                {gallery.map((g) => (
                  <ListRow key={g.id} type="button" onClick={() => { setDoc({ kind: "storage", id: g.id, name: g.name }); setBrowsing(false); }}>
                    <span>{g.name}</span><Faint>{bytes(g.bytes)} · {new Date(g.at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}</Faint>
                  </ListRow>
                ))}
              </List>
            )}
          </>
        )}

        <Line>
          <Label as="span">Cover</Label>
          <Tooltip label={cover ? "Cover page on" : "Cover page off"}><Lightswitch on={cover} ariaLabel="Cover page" onChange={setCover} /></Tooltip>
          <Muted>{cover ? "A first page with who it is to and from. It counts as one page." : "No cover page."}</Muted>
        </Line>
        {cover && (
          <>
            <Line><Label htmlFor="fax-subject">Subject</Label><Input id="fax-subject" maxLength={70} value={subject} onChange={(e) => setSubject(e.target.value)} /></Line>
            <Line><Label htmlFor="fax-note">Note</Label><Note id="fax-note" maxLength={1500} placeholder="A short message for the cover page (optional)" value={note} onChange={(e) => setNote(e.target.value)} /></Line>
          </>
        )}

        <Line style={{ justifyContent: "space-between" }}>
          <Muted>
            {state?.settings ? `${left} of ${state.settings.pagesPerDay} pages left today · up to ${state.settings.maxPagesPerFax} pages a fax` : ""}
            {price ? ` · about ${(price * 100).toFixed(1)}¢ a page plus line time` : ""}
          </Muted>
          <Tooltip label="Send the fax"><NeonButton disabled={!canSend} onClick={() => void send()}><SendIcon size={14} /> {busy ? "Sending…" : "Send fax"}</NeonButton></Tooltip>
        </Line>
      </Card>

      <Line style={{ justifyContent: "space-between" }}>
        <SectionHead>Sent</SectionHead>
        {state?.faxes.some(finished) && <Tooltip label="Clear finished faxes"><Btn type="button" onClick={() => void archive("all")}>CLEAR ALL</Btn></Tooltip>}
      </Line>
      {!state ? <Empty>Loading…</Empty> : state.faxes.length === 0 ? <Empty>No faxes sent yet.</Empty> : state.faxes.map((f) => (
        <Row key={f.id}>
          <div>
            <PeerLine>{f.toName ? `${f.toName} · ` : ""}{formatPhoneDisplay(f.toE164)}</PeerLine>
            <SubLine>{f.filename} · {f.pages} page{f.pages === 1 ? "" : "s"}{f.hasCover ? " with cover" : ""} · {when(f.createdAt)} · {f.sentBy}</SubLine>
            {f.status === "sending" && f.progress && (() => { const p = f.progress; return (
              <>
                <Progress role="progressbar" aria-label="Estimated progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p.fraction * 100)}><span style={{ width: `${Math.round(p.fraction * 100)}%` }} /></Progress>
                <SubLine>On the line now. {f.pages} page{f.pages === 1 ? "" : "s"} usually take about {p.minutes} min (estimate).</SubLine>
              </>
            ); })()}
            {f.status === "failed" && <SubLine>{faxReasonWords(f.failureReason)}{f.pagesSent ? ` (${f.pagesSent} of ${f.pages} pages went out)` : ""}</SubLine>}
          </div>
          <Line style={{ flexWrap: "nowrap" }}>
            {f.canResend
              ? <Tooltip label="Send it again as it was"><Btn type="button" disabled={!!resending || !state.ready} onClick={() => void resend(f)}>{resending === f.id ? "SENDING…" : "RESEND"}</Btn></Tooltip>
              : finished(f) && <Tooltip label="Fill the form again"><Btn type="button" onClick={() => again(f)}>SEND AGAIN</Btn></Tooltip>}
            {finished(f) && <Tooltip label="Clear from this list"><Btn type="button" aria-label="Clear from this list" onClick={() => void archive(f.id)}><CancelIcon size={12} /></Btn></Tooltip>}
            <Pill $tone={STATUS[f.status].tone}>{STATUS[f.status].label}</Pill>
          </Line>
        </Row>
      ))}
    </Wrap>
  );
}
