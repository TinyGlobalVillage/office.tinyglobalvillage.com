"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  Fragment,
  useState,
  useEffect,
  useRef,
  useCallback,
  ChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { colors, rgb } from "../theme";
import { DrawerTabLabel, Input } from "../styled";
import { useDrawerLifecycle, DRAWER_DATA_ATTR } from "../lib/drawerStack";
import { DRAWER_TAB_EVENT, type DrawerTabDetail } from "./dashboardTiles";
import { useDrawerPersistedState } from "../lib/drawerPersist";
import ChatSettingsModal, { UserAvatar, resolveTimezone, type MemberProfile, type ChatSettings as ModalChatSettings } from "./ChatSettingsModal";
import MediaConverterModal, { type MinimizedConversionInfo } from "./MediaConverterModal";
import ChatPicker from "./ChatPicker";
import VoiceRecorder from "./VoiceRecorder";
import VoicePlayer from "./VoicePlayer";
import TalkToText from "./TalkToText";
import CreateGroupModal from "./CreateGroupModal";
import GroupAdminModal from "./GroupAdminModal";
import Tooltip from "./ui/Tooltip";
import NeonX from "./NeonX";
import { askConfirm, showNotice } from "./dialogService";
import { useKnobVisibility } from "../lib/drawerKnobs";
import {
  ChatIcon,
  MembersIcon,
  TrashIcon,
  FileIcon,
  PhotosIcon,
  ContactIcon,
  PollIcon,
  EventIcon,
  ConvertImageIcon,
  ConvertVideoIcon,
  EditIcon,
  CancelIcon,
  SmileIcon,
  AttachIcon,
  SendIcon,
  ReplyIcon,
  MicIcon,
  WaveformIcon,
  VideoIcon,
  PhoneIcon,
  DTogExpandIcon,
  DrawerChatsIcon,
} from "./icons";
import { CallSurface, type RingChannel } from "./call";
import { ChatBar } from "@tgv/module-component-library/components/chat";
import { ReactionBadge, REACTION_BADGE_ROOM } from "@tgv/module-component-library/components/chat/ReactionBadge";
import { SideTab, UnreadBadge, Panel, Header, ControlBtn, TitleWrap, TitleText, TitleChatIcon, AvatarChips, OnlineOverflowBtn, OnlineOverflowMenu, OnlineOverflowItem, OnlinePresenceDot, Resize, MsgScroll, EmptyChat, EmptyIcon, EmptyText, DayDivider, DayDividerLabel, InputArea, ConversionStack, ConversionStrip, ConversionThumb, ConversionThumbPlaceholder, ConversionMeta, ConversionName, ConversionStatus, ConversionProgressWrap, ConversionProgressBar, ConversionProgressPct, ConversionSendBtn, ConversionCancelWrap, FilePreview, FilePreviewName, FilePreviewSize, FilePreviewClose, ThumbPreview, ThumbImg, ThumbRemove, LightboxOverlay, LightboxImg, LightboxControls, LightboxBtn, LightboxScaleText, TypingRow, TypingBubble, TypingDot, TypingText, PickerAnchor, PickerBtn, BubbleRow, BubbleCol, BubbleMeta, BubbleName, BubbleTime, BubbleCard, BubbleChevron, BubbleMenuPopup, BubbleMenuItem, BubbleMenuGlyph, BubbleMenuDivider, ReactEmojiBtn, ReactionTray, ReactionTrayBtn, ReactionTrayStack, ReactionCustomizeBtn, ReactionSlotEmpty, ReactionPickerPanel, ReactionPickerBtn, MsgScrollWrap, ScrollToBottomBtn, EditInput, EditSave, EditCancel, QuotedReply, QuotedFrom, QuotedExcerpt, MoreBtn, ReplyChipRow, ReplyChipCol, ReplyChipFrom, ReplyChipExcerpt, ReplyChipClose, InlineGif, GifPreviewStrip, GifPreviewItem, GifPreviewRemove, OgCard, OgThumb, OgCol, OgSite, OgTitle, OgDesc, AttachImage, AttachFile, AttachGlyph, AttachName, AttachSize, AttachDl, Body, Sidebar, MobileList, MobileListHeader, MobileTitle, MobileHeaderBtn, MobileSearchWrap, MobileSearchInput, MobilePillRow, MobilePill, MobileScroll, MobileArchivedBar, MobileArchivedIcon, MobileRowWrap, MobileRow, MobileMoreBtn, MobileRowMenu, MobileRowAvatar, MobileRowBody, MobileRowName, MobileRowSub, MobileRowMeta, MobileRowDot, MobileRowBadge, MobileRowEmpty, MobileBackBtn, SidebarMobileCollapse, SidebarBackdrop, SidebarHeader, SidebarTabSwitch, SidebarTabBtn, SidebarPlusBtn, SidebarList, SidebarRowWrap, SidebarRow, SidebarRowName, SidebarRowPresence, RowHoverMenuBtn, RowHoverMenu, RowHoverMenuItem, RowMenuGlyph, RowMenuCaret, RowMenuDivider, ArchivedToggle, MuteSubmenu, PinBadge, ClearConfirmOverlay, ContactInfoOverlay, ContactInfoCard, ContactInfoHeader, ContactInfoName, ContactInfoTitle, ContactInfoBody, ContactInfoField, ContactInfoLabel, ContactInfoValue, ClearConfirmCard, ClearConfirmTitle, ClearConfirmBody, ClearConfirmActions, GhostBtn, PrimaryBtn, DangerBtn, SidebarDTog, DTogTab, ConvPane, ChatHeaderRow, ChatHeaderLeft, ChatHeaderName, ChatHeaderSub, ChatHeaderActions, ChatHeaderIconBtn, ChatHeaderMemberDropdown, ChatHeaderMemberSearch, ChatHeaderMemberItem, HeaderMenuDivider, HeaderMenuActionRow, HeaderMenuActionBtn, HeaderMenuFooterBtn, MemoComposerOverlay, MemoComposerCard, MemoComposerHeader, MemoComposerBody, MemoComposerTextarea, MemoComposerFooter, MemoComposerSendBtn, MemoComposerCancelBtn } from "./ChatDrawer.styles";

// ── Types ─────────────────────────────────────────────────────────────────────

type ChatMessage = {
  id: string;
  from: string;
  content: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileMime?: string;
  createdAt: string;
  editedAt?: string;
  readBy?: string[];
  replyTo?: { id: string; from: string; excerpt: string };
  reactions?: Record<string, string[]>;
};

type DmMessage = {
  id: string;
  from: string;
  to: string;
  content: string;
  createdAt: string;
  editedAt?: string;
  readBy?: string[];
  replyTo?: { id: string; from: string; excerpt: string };
  reactions?: Record<string, string[]>;
};

type Profile = MemberProfile;
type ChatSettings = ModalChatSettings;

type GroupChat = {
  id: string;
  name: string;
  createdBy?: string;
  memberIds: string[];
  admins?: string[];
  visibility?: "open" | "restricted" | "invisible";
  banned?: string[];
  invisible?: string[];
  isMember?: boolean;
  isAdmin?: boolean;
};

type GroupMessage = {
  id: string;
  groupId: string;
  from: string;
  content: string;
  createdAt: string;
  editedAt?: string;
  readBy?: string[];
  replyTo?: { id: string; from: string; excerpt: string };
  reactions?: Record<string, string[]>;
};

type Selection =
  | { type: "none" }
  | { type: "tgv" }
  | { type: "dm"; peer: Profile }
  | { type: "group"; groupId: string };

type ActiveCall = {
  channel: RingChannel;
  mode: "active" | "observer";
  /** True while we're still ringing the other side (caller hasn't joined yet). */
  ringing: boolean;
};

type SidebarTab = "users" | "groups";

const DEFAULT_SETTINGS: ChatSettings = {
  showTimestamps: true,
  timestampFormat: "time",
  timezone: "auto",
  fontSize: "sm",
  myFont: "sans",
  whisperModel: "base.en",
};

const SETTINGS_KEY    = "tgv_chat_settings";
const TAB_STORAGE_KEY = "tgv-drawer-tab-chat-y";
const DRAWER_ID       = "chat";
const MIN_W           = 420;
const SIDEBAR_MIN     = 96;
const SIDEBAR_NARROW  = 172;
const SIDEBAR_COLLAPSE_AT = 96;
const SIDEBAR_DEFAULT = 172;
const SIDEBAR_MAX     = 280;

function getDefaultDrawerWidth() {
  if (typeof window === "undefined") return 800;
  return Math.max(MIN_W, Math.round(window.innerWidth * 0.5));
}
function getMaxDrawerWidth() {
  if (typeof window === "undefined") return 1400;
  return Math.round(window.innerWidth * 0.9);
}

const VIOLET = colors.violet;

function getDefaultTabY() {
  if (typeof window === "undefined") return 360;
  return Math.round(window.innerHeight * 0.4);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

function fmtTimestamp(iso: string, format: ChatSettings["timestampFormat"], timezone?: string): string {
  const d = new Date(iso);
  const tz = resolveTimezone(timezone ?? "auto");
  if (format === "relative") {
    const diff = Date.now() - d.getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
  if (format === "time") {
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: tz });
  }
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz });
}

// Returns e.g. "Sunday · April 19, 2026" in the user's selected timezone.
// Used by the day divider that separates messages from different days.
function fmtDayDivider(iso: string, timezone?: string): string {
  const d = new Date(iso);
  const tz = resolveTimezone(timezone ?? "auto");
  return d.toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: tz,
  });
}

// Group key in the user's timezone — two timestamps are "same day" iff this
// returns the same string. ISO 8601 date (YYYY-MM-DD) scoped by timezone.
function dayKey(iso: string, timezone?: string): string {
  const d = new Date(iso);
  const tz = resolveTimezone(timezone ?? "auto");
  return d.toLocaleDateString("en-CA", { timeZone: tz }); // en-CA → YYYY-MM-DD
}

function isImage(mime?: string) { return mime?.startsWith("image/") ?? false; }

function loadSettings(): ChatSettings {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(SETTINGS_KEY) : null;
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { ...DEFAULT_SETTINGS };
}

function FileLightbox({ file, onClose }: { file: File; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const url = URL.createObjectURL(file);

  useEscapeToClose({ open: true, onClose });
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const isVideo = file.type.startsWith("video/");

  return (
    <LightboxOverlay onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
        {isVideo ? (
          <video
            src={url}
            controls
            autoPlay
            style={{ maxWidth: "90vw", maxHeight: "80vh", borderRadius: "0.5rem" }}
          />
        ) : (
          <LightboxImg src={url} alt={file.name} $scale={scale} />
        )}
        {!isVideo && (
          <LightboxControls>
            <LightboxBtn onClick={() => setScale((s) => Math.max(0.25, s - 0.25))}>−</LightboxBtn>
            <LightboxScaleText>{Math.round(scale * 100)}%</LightboxScaleText>
            <LightboxBtn onClick={() => setScale((s) => Math.min(5, s + 0.25))}>+</LightboxBtn>
            <LightboxBtn onClick={() => setScale(1)}>Reset</LightboxBtn>
          </LightboxControls>
        )}
        <LightboxBtn onClick={onClose}>Close</LightboxBtn>
      </div>
    </LightboxOverlay>
  );
}

const DEFAULT_QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const QUICK_REACTIONS_STORAGE_KEY = "tgv_chat_quick_reactions_v1";
const REACTION_PICKER_POOL = [
  "👍","👎","❤️","🔥","😂","😮","😢","😡",
  "🎉","🙏","👀","🤔","💯","😎","🥲","🤩",
  "🥳","💀","🤯","👏","✅","❌","⭐","💡",
  "☕","🍕","🌈","🚀","💤","🎵","🫶","🤝",
];

function padSlots(input: string[]): string[] {
  const out = [...input];
  while (out.length < 6) out.push("");
  return out.slice(0, 6);
}

function useQuickReactions(): [string[], (next: string[]) => void] {
  const [slots, setSlots] = useState<string[]>(DEFAULT_QUICK_REACTIONS);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const load = () => {
      try {
        const raw = window.localStorage.getItem(QUICK_REACTIONS_STORAGE_KEY);
        if (!raw) { setSlots(DEFAULT_QUICK_REACTIONS); return; }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSlots(padSlots(parsed));
      } catch { /* ignore */ }
    };
    load();
    const onUpdate = () => load();
    window.addEventListener("tgv-quick-reactions-updated", onUpdate);
    return () => window.removeEventListener("tgv-quick-reactions-updated", onUpdate);
  }, []);
  const update = (next: string[]) => {
    const final = padSlots(next);
    setSlots(final);
    try { window.localStorage.setItem(QUICK_REACTIONS_STORAGE_KEY, JSON.stringify(final)); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent("tgv-quick-reactions-updated"));
  };
  return [slots, update];
}

// Matches Giphy media URLs (we only auto-embed trusted hosts so random
// .gif links in pasted messages don't auto-play content we didn't vet).
const GIF_URL_RE = /https?:\/\/(?:media\d*\.giphy\.com|giphy\.com|i\.giphy\.com)\/media\/[^\s]+\.gif\b/gi;

function extractGifUrls(text: string): string[] {
  if (!text) return [];
  const matches = text.match(GIF_URL_RE);
  return matches ? Array.from(new Set(matches)) : [];
}

function stripGifUrls(text: string): string {
  return text.replace(GIF_URL_RE, "").replace(/\s+/g, " ").trim();
}

const URL_RE = /https?:\/\/[^\s<>"')]+/gi;
function extractFirstUrl(text: string): string | null {
  if (!text) return null;
  const matches = text.match(URL_RE);
  if (!matches) return null;
  for (const u of matches) {
    if (GIF_URL_RE.test(u)) { GIF_URL_RE.lastIndex = 0; continue; }
    GIF_URL_RE.lastIndex = 0;
    return u;
  }
  return null;
}

function makeExcerpt(content: string, fileName?: string): string {
  const source = (content?.trim() || "") || (fileName ? `📎 ${fileName}` : "");
  const max = 118;
  const single = source.replace(/\s+/g, " ").trim();
  if (single.length <= max) return single;
  return single.slice(0, max).trimEnd() + "…";
}

type OgMeta = { url: string; title?: string; description?: string; image?: string; siteName?: string };
const OG_CACHE = new Map<string, OgMeta | null>();
function fetchOg(url: string): Promise<OgMeta | null> {
  if (OG_CACHE.has(url)) return Promise.resolve(OG_CACHE.get(url) ?? null);
  return fetch(`/api/chat/og?url=${encodeURIComponent(url)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((meta) => {
      const m = meta && typeof meta === "object" ? meta as OgMeta : null;
      OG_CACHE.set(url, m);
      return m;
    })
    .catch(() => { OG_CACHE.set(url, null); return null; });
}

function OgPreview({ url }: { url: string }) {
  const [meta, setMeta] = useState<OgMeta | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    fetchOg(url).then((m) => { if (alive) { setMeta(m); setLoaded(true); } });
    return () => { alive = false; };
  }, [url]);
  if (!loaded || !meta || (!meta.title && !meta.description && !meta.image)) return null;
  return (
    <OgCard href={url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
      {meta.image && <OgThumb src={meta.image} alt="" loading="lazy" />}
      <OgCol>
        {meta.siteName && <OgSite>{meta.siteName}</OgSite>}
        {meta.title && <OgTitle>{meta.title}</OgTitle>}
        {meta.description && <OgDesc>{meta.description}</OgDesc>}
      </OgCol>
    </OgCard>
  );
}

// ── WhatsApp row-menu: per-row meta (client-side, localStorage-backed) ───────

type RowMetaEntry = {
  pinned?: boolean;
  archived?: boolean;
  muteUntil?: number | "always";
  markedUnread?: boolean;
  blocked?: boolean;
  deleted?: boolean;
};

const ROW_META_KEY = "tgv_chat_row_meta";

function loadRowMeta(): Record<string, RowMetaEntry> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem(ROW_META_KEY) ?? "{}"); }
  catch { return {}; }
}

// Pin server-round-trip helpers. Pins moved server-side (lib/chat-pins.ts);
// localStorage rowMeta.pinned is now just a hydrated cache of server state.
type ServerPin = { chatId: string; userId: string | null; menu: "users" | "groups" | "both"; pinnedAt: string };

function rowKeyToPinTarget(key: string): { chatId: string; menu: "users" | "groups" | "both" } | null {
  if (key === "tgv:all") return { chatId: "tgv", menu: "both" };
  if (key.startsWith("u:")) return { chatId: key.slice(2), menu: "users" };
  if (key.startsWith("g:")) return { chatId: key.slice(2), menu: "groups" };
  return null;
}

function pinToRowKey(pin: ServerPin): string | null {
  if (pin.chatId === "tgv") return "tgv:all";
  if (pin.menu === "users") return `u:${pin.chatId}`;
  if (pin.menu === "groups") return `g:${pin.chatId}`;
  return null;
}

function isMuted(entry?: RowMetaEntry): boolean {
  if (!entry?.muteUntil) return false;
  if (entry.muteUntil === "always") return true;
  return entry.muteUntil > Date.now();
}

// WhatsApp-style menu icons — inline SVG, currentColor, 14px
const WA_ICON_SIZE = 14;
const WaX = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M6 18L18 6"/></svg>);
const WaPopout = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6"/><path d="M20 4L10 14"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/></svg>);
const WaUnread = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>);
const WaArchive = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/></svg>);
const WaPin = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v7M8 9h8l-1 5H9l-1-5zM12 14v8"/></svg>);
const WaBlock = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>);
const WaMute = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0v5l2 3H4l2-3V8z"/><path d="M10 19a2 2 0 0 0 4 0"/><path d="M3 3l18 18"/></svg>);
const WaInfo = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M12 11v5"/></svg>);
const WaExport = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v12"/><path d="M8 8l4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>);
const WaClear = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M16 8l-8 8"/></svg>);
const WaTrash = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/></svg>);
const WaExit = () => (<svg width={WA_ICON_SIZE} height={WA_ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/></svg>);
const GearIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.04A1.65 1.65 0 0 0 10 3.09V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.04A1.65 1.65 0 0 0 20.91 10H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const MemoIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h12l4 4v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
    <path d="M16 4v4h4"/>
    <path d="M8 13h8M8 17h5"/>
  </svg>
);

function DTogGrip() {
  return (
    <svg width="14" height="30" viewBox="0 0 14 30" fill="currentColor" aria-hidden="true">
      <polygon points="7,0.5 2.5,5 11.5,5" />
      <rect x="1" y="8.5" width="12" height="2" rx="1" />
      <rect x="1" y="13" width="12" height="2" rx="1" />
      <rect x="1" y="17.5" width="12" height="2" rx="1" />
      <polygon points="7,29.5 2.5,25 11.5,25" />
    </svg>
  );
}

const DTOG_CLICK_SLOP = 4;

// ── File attachment ────────────────────────────────────────────────────────────

function FileAttachment({ url, name, size, mime, accent }: { url: string; name?: string; size?: number; mime?: string; accent?: string }) {
  if (isImage(mime)) {
    return (
      <a href={url} target="_blank" rel="noreferrer" style={{ display: "block" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <AttachImage src={url} alt={name ?? "image"} />
      </a>
    );
  }
  if (mime?.startsWith("audio/")) {
    return <VoicePlayer url={url} accent={accent} />;
  }
  return (
    <AttachFile href={url} target="_blank" rel="noreferrer" download={name}>
      <AttachGlyph>
        {mime?.startsWith("video/") ? "🎥" : "📎"}
      </AttachGlyph>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <AttachName>{name ?? "file"}</AttachName>
        {size && <AttachSize>{fmtBytes(size)}</AttachSize>}
      </div>
      <AttachDl>↓</AttachDl>
    </AttachFile>
  );
}

// ── Message bubble (shared by chat + DM) ─────────────────────────────────────

function ReadCheck({ state, accent }: { state: "sent" | "read"; accent?: string }) {
  const color = state === "read" ? (accent || colors.cyan) : "var(--t-textGhost)";
  return (
    <Tooltip label={state === "read" ? "Read" : "Sent"}>
    <span
      aria-label={state === "read" ? "Read" : "Sent"}
      style={{ display: "inline-flex", alignItems: "center", marginLeft: 4, color }}
    >
      <svg width="14" height="9" viewBox="0 0 14 9" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1 4.5 L4 7.5 L10 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        {state === "read" && (
          <path d="M4.5 4.5 L7.5 7.5 L13.5 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
    </Tooltip>
  );
}

const EDIT_WINDOW_MS = 30 * 60 * 1000;

function MessageBubble({
  id, from, content, fileUrl, fileName, fileSize, fileMime, createdAt, editedAt,
  readBy, peerUsername, replyTo, reactions, currentUser,
  profile, isMe, settings, canDelete,
  onDelete, onEdit, onReply, onJumpToReply, onReact,
}: {
  id: string; from: string; content: string;
  fileUrl?: string; fileName?: string; fileSize?: number; fileMime?: string;
  createdAt: string; editedAt?: string;
  readBy?: string[]; peerUsername?: string;
  replyTo?: { id: string; from: string; excerpt: string };
  reactions?: Record<string, string[]>;
  currentUser?: string;
  profile?: Profile; isMe: boolean;
  settings: ChatSettings; canDelete: boolean;
  onDelete: () => void; onEdit: (content: string) => void;
  onReply?: () => void;
  onJumpToReply?: (id: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
}) {
  const accent = profile?.accentColor ?? "#4ade80";
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(content);
  const [replyExpanded, setReplyExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [reactTrayOpen, setReactTrayOpen] = useState(false);
  const [reactTrayPos, setReactTrayPos] = useState<{ top: number; left: number } | null>(null);
  const [reactEditMode, setReactEditMode] = useState(false);
  const [quickReactions, setQuickReactions] = useQuickReactions();
  const chevronRef = useRef<HTMLButtonElement>(null);
  const reactBtnRef = useRef<HTMLButtonElement>(null);

  const ageMs = Date.now() - new Date(createdAt).getTime();
  const canEdit = isMe && ageMs < EDIT_WINDOW_MS;

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    window.addEventListener("click", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!reactTrayOpen) { setReactEditMode(false); return; }
    const close = () => { setReactTrayOpen(false); setReactEditMode(false); };
    window.addEventListener("click", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [reactTrayOpen]);

  const openReactTray = (e: React.MouseEvent, anchor: HTMLElement | null) => {
    e.stopPropagation();
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const TRAY_WIDTH = 220;
    const TRAY_HEIGHT = 44;
    let left = r.left + r.width / 2 - TRAY_WIDTH / 2;
    if (left < 8) left = 8;
    if (left + TRAY_WIDTH > window.innerWidth - 8) left = window.innerWidth - TRAY_WIDTH - 8;
    const aboveTop = r.top - TRAY_HEIGHT - 8;
    const top = aboveTop >= 8 ? aboveTop : r.bottom + 8;
    setReactTrayPos({ top, left });
    setReactTrayOpen(true);
  };

  const pickReaction = (emoji: string) => {
    setReactTrayOpen(false);
    if (onReact) onReact(id, emoji);
  };

  const openMenuAt = (anchor: HTMLElement | null) => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const MENU_WIDTH = 188;
    const MENU_HEIGHT_EST = 400;
    let left = r.right - MENU_WIDTH;
    if (left < 8) left = 8;
    if (left + MENU_WIDTH > window.innerWidth - 8) left = window.innerWidth - MENU_WIDTH - 8;
    const belowTop = r.bottom + 6;
    const fitsBelow = belowTop + MENU_HEIGHT_EST <= window.innerHeight - 8;
    const top = fitsBelow ? belowTop : Math.max(8, r.top - MENU_HEIGHT_EST - 6);
    setMenuPos({ top, left });
    setMenuOpen(true);
  };

  const openMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    openMenuAt(chevronRef.current);
  };

  const closeMenu = () => setMenuOpen(false);

  // Long-press (touch-hold ~500ms) on the bubble → open action menu.
  const longPressTimer = useRef<number | null>(null);
  const longPressFired = useRef(false);
  const longPressStart = useRef<{ x: number; y: number } | null>(null);
  const LONG_PRESS_MS = 500;
  const LONG_PRESS_SLOP = 10;
  const onBubbleTouchStart = (e: React.TouchEvent) => {
    if (editing) return;
    const t = e.touches[0];
    if (!t) return;
    longPressFired.current = false;
    longPressStart.current = { x: t.clientX, y: t.clientY };
    if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
    longPressTimer.current = window.setTimeout(() => {
      longPressFired.current = true;
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch { /* ignore */ } }
      openMenuAt(chevronRef.current);
    }, LONG_PRESS_MS);
  };
  const onBubbleTouchMove = (e: React.TouchEvent) => {
    if (!longPressStart.current) return;
    const t = e.touches[0];
    if (!t) return;
    const dx = t.clientX - longPressStart.current.x;
    const dy = t.clientY - longPressStart.current.y;
    if (Math.abs(dx) > LONG_PRESS_SLOP || Math.abs(dy) > LONG_PRESS_SLOP) {
      if (longPressTimer.current) { window.clearTimeout(longPressTimer.current); longPressTimer.current = null; }
    }
  };
  const onBubbleTouchEnd = (e: React.TouchEvent) => {
    if (longPressTimer.current) { window.clearTimeout(longPressTimer.current); longPressTimer.current = null; }
    longPressStart.current = null;
    if (longPressFired.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onBubbleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openMenuAt(chevronRef.current);
  };

  const saveEdit = () => {
    if (editVal.trim()) onEdit(editVal.trim());
    setEditing(false);
  };

  const copyContent = async () => {
    try { await navigator.clipboard.writeText(content); } catch { /* ignore */ }
  };

  const showInfo = () => {
    const created = new Date(createdAt).toLocaleString();
    const edited = editedAt ? new Date(editedAt).toLocaleString() : null;
    const readers = readBy && readBy.length ? readBy.join(", ") : "—";
    void showNotice({ title: "Message info", message: `From: ${profile?.displayName ?? from}\nSent: ${created}${edited ? `\nEdited: ${edited}` : ""}\nRead by: ${readers}`, intent: "primary" });
  };

  const stub = (what: string) => () => void showNotice({ title: "Coming soon", message: `${what}: coming soon`, intent: "primary" });

  return (
    <BubbleRow $isMe={isMe} data-msg-id={id}>
      <UserAvatar
        profile={profile ?? { displayName: from, accentColor: "#4ade80", avatarUrl: "" }}
        size={28}
      />
      <BubbleCol $isMe={isMe}>
        <BubbleMeta $isMe={isMe}>
          <BubbleName $color={accent}>
            {isMe ? "You" : (profile?.displayName ?? from)}
          </BubbleName>
          {settings.showTimestamps && (
            <BubbleTime>
              {fmtTimestamp(createdAt, settings.timestampFormat, settings.timezone)}
              {editedAt && " · edited"}
            </BubbleTime>
          )}
          {isMe && peerUsername && (
            <ReadCheck
              state={readBy?.includes(peerUsername) ? "read" : "sent"}
              accent={accent}
            />
          )}
        </BubbleMeta>
        <BubbleCard
          $isMe={isMe}
          $accent={accent}
          onTouchStart={onBubbleTouchStart}
          onTouchMove={onBubbleTouchMove}
          onTouchEnd={onBubbleTouchEnd}
          onTouchCancel={onBubbleTouchEnd}
          onContextMenu={onBubbleContextMenu}
          style={reactions && Object.values(reactions).some((u) => u.length > 0) ? { marginTop: REACTION_BADGE_ROOM } : undefined}
        >
          {/* The reaction sits on the corner nearest the middle of the chat (Gio 2026-11-19). */}
          <ReactionBadge
            reactions={reactions}
            me={currentUser}
            side={isMe ? "left" : "right"}
            label="Change reaction"
            onOpen={onReact ? (e) => openReactTray(e, e.currentTarget) : undefined}
          />
          {editing ? (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <EditInput value={editVal} onChange={(e) => setEditVal(e.target.value)}
                onKeyDown={(e: ReactKeyboardEvent<HTMLInputElement>) => {
                  if (e.key === "Enter") saveEdit();
                  if (e.key === "Escape") setEditing(false);
                }}
                autoFocus />
              <EditSave onClick={saveEdit}>Save</EditSave>
              <EditCancel onClick={() => setEditing(false)}>✕</EditCancel>
            </div>
          ) : (() => {
            const gifs = extractGifUrls(content);
            const plain = gifs.length ? stripGifUrls(content) : content;
            const linkUrl = extractFirstUrl(plain);
            const excerptTruncated = replyTo ? replyTo.excerpt.length >= 118 : false;
            return (
              <>
                {replyTo && (
                  <Tooltip label="Jump to replied message">
                  <QuotedReply
                    $accent={accent}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onJumpToReply) onJumpToReply(replyTo.id);
                    }}
                    aria-label="Jump to replied message"
                  >
                    <QuotedFrom $accent={accent}>{replyTo.from}</QuotedFrom>
                    <QuotedExcerpt $expanded={replyExpanded}>{replyTo.excerpt}</QuotedExcerpt>
                    {excerptTruncated && (
                      <MoreBtn
                        onClick={(e) => {
                          e.stopPropagation();
                          setReplyExpanded((v) => !v);
                        }}
                      >
                        {replyExpanded ? "Less" : "More"}
                      </MoreBtn>
                    )}
                  </QuotedReply>
                  </Tooltip>
                )}
                {plain && <p style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>{plain}</p>}
                {gifs.map((url) => (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <InlineGif key={url} src={url} alt="gif" loading="lazy" />
                ))}
                {linkUrl && <OgPreview url={linkUrl} />}
                {fileUrl && <FileAttachment url={fileUrl} name={fileName} size={fileSize} mime={fileMime} accent={accent} />}
              </>
            );
          })()}
          {!editing && (
            <>
              <BubbleChevron
                ref={chevronRef}
                $isMe={isMe}
                $accent={accent}
                data-open={menuOpen ? "true" : "false"}
                onClick={openMenu}
                aria-label="Message actions"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 5.25 L7 8.75 L10.5 5.25" />
                </svg>
              </BubbleChevron>
              {onReact && (
                <ReactEmojiBtn
                  ref={reactBtnRef}
                  $isMe={isMe}
                  $accent={accent}
                  onClick={(e) => openReactTray(e, reactBtnRef.current)}
                  aria-label="React"
                >
                  <SmileIcon size={14} />
                </ReactEmojiBtn>
              )}
            </>
          )}
        </BubbleCard>
      </BubbleCol>
      {menuOpen && menuPos && createPortal(
        <BubbleMenuPopup
          $accent={accent}
          style={{ top: menuPos.top, left: menuPos.left }}
          onClick={(e) => e.stopPropagation()}
        >
          {onReply && (
            <BubbleMenuItem onClick={() => { closeMenu(); onReply(); }}>
              <BubbleMenuGlyph><ReplyIcon size={14} /></BubbleMenuGlyph> Reply
            </BubbleMenuItem>
          )}
          {onReact && (
            <BubbleMenuItem onClick={(e) => {
              closeMenu();
              openReactTray(e, chevronRef.current);
            }}>
              <BubbleMenuGlyph><SmileIcon size={14} /></BubbleMenuGlyph> React
            </BubbleMenuItem>
          )}
          <BubbleMenuItem onClick={() => { closeMenu(); stub("Star")(); }}>
            <BubbleMenuGlyph>☆</BubbleMenuGlyph> Star
          </BubbleMenuItem>
          <BubbleMenuItem onClick={() => { closeMenu(); stub("Pin")(); }}>
            <BubbleMenuGlyph>📌</BubbleMenuGlyph> Pin
          </BubbleMenuItem>
          <BubbleMenuItem onClick={() => { closeMenu(); stub("Forward")(); }}>
            <BubbleMenuGlyph>↪</BubbleMenuGlyph> Forward
          </BubbleMenuItem>
          <BubbleMenuItem onClick={() => { closeMenu(); copyContent(); }}>
            <BubbleMenuGlyph>⧉</BubbleMenuGlyph> Copy
          </BubbleMenuItem>
          {canEdit && (
            <BubbleMenuItem onClick={() => { closeMenu(); setEditing(true); setEditVal(content); }}>
              <BubbleMenuGlyph><EditIcon size={14} /></BubbleMenuGlyph> Edit
            </BubbleMenuItem>
          )}
          {isMe && (
            <BubbleMenuItem onClick={() => { closeMenu(); showInfo(); }}>
              <BubbleMenuGlyph>ⓘ</BubbleMenuGlyph> Info
            </BubbleMenuItem>
          )}
          {!isMe && (
            <BubbleMenuItem onClick={() => { closeMenu(); stub("Report")(); }}>
              <BubbleMenuGlyph>⚠</BubbleMenuGlyph> Report
            </BubbleMenuItem>
          )}
          {canDelete && (
            <>
              <BubbleMenuDivider />
              <BubbleMenuItem $danger onClick={() => { closeMenu(); onDelete(); }}>
                <BubbleMenuGlyph><TrashIcon size={14} /></BubbleMenuGlyph> Delete
              </BubbleMenuItem>
            </>
          )}
          <BubbleMenuDivider />
          <BubbleMenuItem onClick={() => { closeMenu(); stub("Select messages")(); }}>
            <BubbleMenuGlyph>☑</BubbleMenuGlyph> Select messages
          </BubbleMenuItem>
        </BubbleMenuPopup>,
        document.body,
      )}
      {reactTrayOpen && reactTrayPos && createPortal(
        <ReactionTrayStack
          style={{ top: reactTrayPos.top, left: reactTrayPos.left }}
          onClick={(e) => e.stopPropagation()}
        >
          <ReactionTray $accent={accent}>
            {quickReactions.map((emoji, i) => {
              if (!emoji) {
                return reactEditMode ? (
                  <ReactionSlotEmpty key={`empty-${i}`} aria-label="Empty slot" type="button" onClick={(e) => e.stopPropagation()}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </ReactionSlotEmpty>
                ) : null;
              }
              return (
                <ReactionTrayBtn
                  key={`slot-${i}-${emoji}`}
                  $accent={accent}
                  onClick={() => {
                    if (reactEditMode) {
                      const next = [...quickReactions];
                      next[i] = "";
                      setQuickReactions(next);
                    } else {
                      pickReaction(emoji);
                    }
                  }}
                  aria-label={reactEditMode ? `Clear ${emoji}` : `React with ${emoji}`}
                >
                  {emoji}
                </ReactionTrayBtn>
              );
            })}
            <Tooltip label={reactEditMode ? "Done" : "Customize"}>
            <ReactionCustomizeBtn
              type="button"
              $active={reactEditMode}
              onClick={() => setReactEditMode((v) => !v)}
              aria-label={reactEditMode ? "Close reaction customizer" : "Customize reactions"}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </ReactionCustomizeBtn>
            </Tooltip>
          </ReactionTray>
          {reactEditMode && (
            <ReactionPickerPanel>
              {REACTION_PICKER_POOL.map((emoji) => {
                const on = quickReactions.includes(emoji);
                return (
                  <ReactionPickerBtn
                    key={emoji}
                    type="button"
                    $on={on}
                    onClick={() => {
                      if (on) {
                        setQuickReactions(quickReactions.map((s) => (s === emoji ? "" : s)));
                      } else {
                        const emptyIdx = quickReactions.findIndex((s) => !s);
                        if (emptyIdx === -1) return;
                        const next = [...quickReactions];
                        next[emptyIdx] = emoji;
                        setQuickReactions(next);
                      }
                    }}
                    aria-label={on ? `Remove ${emoji}` : `Add ${emoji}`}
                  >
                    {emoji}
                  </ReactionPickerBtn>
                );
              })}
            </ReactionPickerPanel>
          )}
        </ReactionTrayStack>,
        document.body,
      )}
    </BubbleRow>
  );
}

// ── ScrollableMessages ───────────────────────────────────────────────────────

function ScrollableMessages({ children, innerRef }: { children: React.ReactNode; innerRef?: React.MutableRefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [showJump, setShowJump] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (innerRef) innerRef.current = el;
    const onScroll = () => {
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
      setShowJump(dist > 200);
    };
    onScroll();
    el.addEventListener("scroll", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (innerRef) innerRef.current = null;
    };
  }, [innerRef]);

  const jumpToBottom = () => {
    const el = ref.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  return (
    <MsgScrollWrap>
      <MsgScroll ref={ref}>{children}</MsgScroll>
      <ScrollToBottomBtn $visible={showJump} onClick={jumpToBottom} aria-label="Jump to latest">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 5.5 L7 9 L10.5 5.5" />
        </svg>
      </ScrollToBottomBtn>
    </MsgScrollWrap>
  );
}

// ── Main ChatDrawer ───────────────────────────────────────────────────────────

type ChatDrawerProps = {
  popout?: boolean;
  popoutPeer?: string | null;
  popoutGroup?: string | null;
};

export default function ChatDrawer({ popout = false, popoutPeer = null, popoutGroup = null }: ChatDrawerProps = {}) {
  const [open, setOpen]           = useState(popout);
  const [width, setWidth]         = useDrawerPersistedState<number>(DRAWER_ID, "width", 800);
  const [anchor, setAnchor]       = useDrawerPersistedState<"left" | "right">(DRAWER_ID, "anchor", "left");
  const [maxW, setMaxW]           = useState(1400);
  const [tabY, setTabY]           = useState<number>(480);
  const [selection, setSelection] = useDrawerPersistedState<Selection>(DRAWER_ID, "selection", { type: "tgv" });
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  const [sidebarTab, setSidebarTab] = useDrawerPersistedState<SidebarTab>(DRAWER_ID, "sidebarTab", "users");
  const [sidebarCollapsed, setSidebarCollapsed] = useDrawerPersistedState<boolean>(DRAWER_ID, "sidebarCollapsed", false);
  const [sidebarWidth, setSidebarWidth] = useDrawerPersistedState<number>(DRAWER_ID, "sidebarWidth", SIDEBAR_DEFAULT);
  const [mobileCompact, setMobileCompact] = useState(false);
  /** A dm:<username> from a shared link, held until the profile list has loaded. */
  const [pendingDm, setPendingDm] = useState<string | null>(null);

  const { position: stackPosition } = useDrawerLifecycle({
    id: DRAWER_ID,
    open,
    setOpen,
      // The open conversation is the address: tgv · dm:<username> · group:<id>; else the sidebar tab.
    urlView: selection.type === "dm" ? `dm:${selection.peer.username}` : selection.type === "group" ? `group:${selection.groupId}` : selection.type === "tgv" ? "tgv" : sidebarTab,
    url: !popout,
  });

  // Child-surface opener: searching "groups" on the dashboard opens this
  // drawer with its sidebar already on the Groups tab (see OFFICE_CHILDREN).
  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<DrawerTabDetail>).detail;
      if (!d || d.drawer !== DRAWER_ID) return;
      if (d.tab === "users" || d.tab === "groups") { setSidebarTab(d.tab); return; }
      // A shared conversation link. A dm waits for the profile list (pendingDm below).
      if (d.tab === "tgv") setSelection({ type: "tgv" });
      else if (d.tab.startsWith("group:")) { setSidebarTab("groups"); setSelection({ type: "group", groupId: d.tab.slice(6) }); }
      else if (d.tab.startsWith("dm:")) setPendingDm(d.tab.slice(3));
    };
    window.addEventListener(DRAWER_TAB_EVENT, handler);
    return () => window.removeEventListener(DRAWER_TAB_EVENT, handler);
  }, [setSidebarTab, setSelection]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => {
      const isMobile = mq.matches;
      setMobileCompact(isMobile);
      setSidebarWidth((prev) => (isMobile ? 100 : prev < SIDEBAR_NARROW ? SIDEBAR_DEFAULT : prev));
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (mobileCompact && !open) setMobileView("list");
  }, [mobileCompact, open]);
  const [groups, setGroups] = useState<GroupChat[]>([]);
  const [groupMessages, setGroupMessages] = useState<GroupMessage[]>([]);
  const [groupSending, setGroupSending] = useState(false);
  const [groupInput, setGroupInput] = useDrawerPersistedState<string>(DRAWER_ID, "groupInput", "");
  const groupBottomRef = useRef<HTMLDivElement>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupAdminId, setGroupAdminId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [rowHoverMenu, setRowHoverMenu] = useState<string | null>(null);
  const [muteSubmenuFor, setMuteSubmenuFor] = useState<string | null>(null);
  const [contactInfoFor, setContactInfoFor] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useDrawerPersistedState<boolean>(DRAWER_ID, "showArchived", false);
  const [mobileView, setMobileView] = useDrawerPersistedState<"list" | "chat">(DRAWER_ID, "mobileView", "list");
  const [mobileFilter, setMobileFilter] = useDrawerPersistedState<"all" | "unread" | "favorites" | "groups">(DRAWER_ID, "mobileFilter", "all");
  const [mobileSearch, setMobileSearch] = useDrawerPersistedState<string>(DRAWER_ID, "mobileSearch", "");
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFired = useRef(false);
  const startLongPress = useCallback((rowKey: string) => {
    longPressFired.current = false;
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      longPressFired.current = true;
      setRowHoverMenu(rowKey);
      setMuteSubmenuFor(null);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try { navigator.vibrate?.(15); } catch { /* ignore */ }
      }
    }, 450);
  }, []);
  const cancelLongPress = useCallback(() => {
    if (longPressTimer.current) { clearTimeout(longPressTimer.current); longPressTimer.current = null; }
  }, []);
  const [rowMeta, setRowMeta] = useState<Record<string, RowMetaEntry>>({});
  // attachMenuOpen / composerMoreOpen are now owned by ChatBar (@tgv/module-connect).
  const [pickerOpen, setPickerOpen] = useState(false);
  const [onlineOverflowOpen, setOnlineOverflowOpen] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [talkActive, setTalkActive] = useState(false);
  const [composerNarrow, setComposerNarrow] = useState(false);
  const [headerMembersOpen, setHeaderMembersOpen] = useState(false);
  const [headerMenuLatched, setHeaderMenuLatched] = useState(false);
  const [headerMemberQuery, setHeaderMemberQuery] = useState("");
  const headerMenuLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openHeaderMenu = useCallback(() => {
    if (headerMenuLeaveTimer.current) { clearTimeout(headerMenuLeaveTimer.current); headerMenuLeaveTimer.current = null; }
    setHeaderMembersOpen(true);
  }, []);
  const scheduleCloseHeaderMenu = useCallback(() => {
    if (headerMenuLeaveTimer.current) clearTimeout(headerMenuLeaveTimer.current);
    headerMenuLeaveTimer.current = setTimeout(() => {
      setHeaderMembersOpen((open) => {
        setHeaderMenuLatched((latched) => {
          if (latched) return latched;
          return false;
        });
        return false;
      });
    }, 180);
  }, []);
  const [memoComposerFor, setMemoComposerFor] = useState<MemberProfile | null>(null);
  const [memoDraft, setMemoDraft] = useState("");
  const [memoSending, setMemoSending] = useState(false);
  const inputRowRef = useRef<HTMLDivElement>(null);
  const talkTriggerRef = useRef<HTMLDivElement>(null);
  const voiceTriggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = inputRowRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setComposerNarrow(w > 0 && w < 340);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const [messages, setMessages]   = useState<ChatMessage[]>([]);
  const [profiles, setProfiles]   = useState<Profile[]>([]);
  useEffect(() => {
    if (!pendingDm || profiles.length === 0) return;
    const peer = profiles.find((p) => p.username === pendingDm);
    if (peer) setSelection({ type: "dm", peer });
    setPendingDm(null);
  }, [pendingDm, profiles, setSelection]);
  const [presence, setPresence]   = useState<{ sysUser: string; online: boolean }[]>([]);
  const [currentUser, setCurrentUser] = useState<string>("");
  const isExec = currentUser === "admin" || currentUser === "marmar";
  const [input, setInput]         = useDrawerPersistedState<string>(DRAWER_ID, "input", "");
  const [sending, setSending]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [storagePercent, setStoragePercent] = useState(0);
  const [unread, setUnread]       = useState(0);
  const [settings, setSettings]   = useState<ChatSettings>(DEFAULT_SETTINGS);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [converterType, setConverterType] = useState<"image" | "video" | null>(null);
  const [pendingConversions, setPendingConversions] = useState<Array<{
    jobId: string;
    format: "h264" | "h265" | "vp9" | "gif";
    fileName: string;
    thumbUrl: string | null;
    percent: number;
    done: boolean;
    resultFile: File | null;
    error: string | null;
    pulse: number;
  }>>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  const [dmMessages, setDmMessages] = useState<DmMessage[]>([]);
  const [dmInput, setDmInput]     = useState("");
  const [dmSending, setDmSending] = useState(false);

  const [typers, setTypers]       = useState<string[]>([]);
  const lastTypingSentRef         = useRef(0);

  const [replyTarget, setReplyTarget] = useState<{
    id: string;
    from: string;
    excerpt: string;
  } | null>(null);

  const scrollToMessage = useCallback((targetId: string) => {
    if (typeof document === "undefined") return;
    const el = document.querySelector<HTMLElement>(`[data-msg-id="${CSS.escape(targetId)}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.style.transition = "background 0.4s";
    el.style.background = "rgba(74, 222, 128, 0.15)";
    setTimeout(() => { el.style.background = ""; }, 900);
  }, []);

  const fileRef     = useRef<HTMLInputElement>(null);
  const photoRef    = useRef<HTMLInputElement>(null);
  const bottomRef   = useRef<HTMLDivElement>(null);
  const dmBottomRef = useRef<HTMLDivElement>(null);
  const seenCount   = useRef(0);
  const lastSeenId  = useRef<string>("");
  const resizing    = useRef(false);
  const startX      = useRef(0);
  const startW      = useRef(0);
  const startTabY   = useRef(0);
  const startTabPos = useRef(0);
  const didDrag     = useRef(false);

  const isAdmin = profiles.find((p) => p.username === currentUser)?.role === "admin";

  // Generate thumbnail for upload file preview
  useEffect(() => {
    if (!uploadFile) { setThumbUrl(null); return; }
    if (uploadFile.type.startsWith("image/")) {
      const url = URL.createObjectURL(uploadFile);
      setThumbUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    if (uploadFile.type.startsWith("video/")) {
      const url = URL.createObjectURL(uploadFile);
      const vid = document.createElement("video");
      vid.src = url;
      vid.muted = true;
      vid.currentTime = 0.15;
      vid.onloadeddata = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 120;
        canvas.height = 90;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(vid, 0, 0, 120, 90);
        setThumbUrl(canvas.toDataURL());
        URL.revokeObjectURL(url);
      };
      vid.onerror = () => URL.revokeObjectURL(url);
      return;
    }
    setThumbUrl(null);
  }, [uploadFile]);

  useEffect(() => {
    setSettings(loadSettings());
    setTabY(getDefaultTabY());
    const initialMax = getMaxDrawerWidth();
    setMaxW(initialMax);
    setWidth((prev) => Math.min(initialMax, prev || getDefaultDrawerWidth()));
    const savedLastSeen = localStorage.getItem("tgv_chat_last_seen_id");
    if (savedLastSeen) lastSeenId.current = savedLastSeen;
    const onResize = () => setMaxW(getMaxDrawerWidth());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [setWidth]);

  const { hideKnob } = useKnobVisibility();

  const loadProfiles = useCallback(async () => {
    const [profRes, presRes] = await Promise.all([
      fetch("/api/users/profile").then((r) => r.json()).catch(() => ({ profiles: [] })),
      fetch("/api/presence").then((r) => r.json()).catch(() => []),
    ]);
    setProfiles(profRes.profiles ?? []);
    setPresence(Array.isArray(presRes) ? presRes : []);
  }, []);

  useEffect(() => {
    Promise.all([
      fetch("/api/users/me").then((r) => r.json()).catch(() => null),
      fetch("/api/users/profile").then((r) => r.json()).catch(() => ({ profiles: [] })),
      fetch("/api/presence").then((r) => r.json()).catch(() => []),
    ]).then(([meRes, profRes, presRes]) => {
      setCurrentUser(meRes?.username ?? "admin");
      setProfiles(profRes.profiles ?? []);
      setPresence(Array.isArray(presRes) ? presRes : []);
    });
  }, []);

  const loadGroups = useCallback(async () => {
    try {
      const d = await fetch("/api/chat/group").then((r) => r.json());
      setGroups(Array.isArray(d?.groups) ? d.groups : []);
    } catch { /* ignore */ }
  }, []);

  const loadGroupMessages = useCallback(async (groupId: string) => {
    try {
      const d = await fetch(`/api/chat/group/messages?groupId=${encodeURIComponent(groupId)}`).then((r) => r.json());
      setGroupMessages(Array.isArray(d?.messages) ? d.messages : []);
    } catch { /* ignore */ }
  }, []);

  const sendGroupMessage = async () => {
    if (selection.type !== "group" || !groupInput.trim() || groupSending) return;
    setGroupSending(true);
    try {
      const res = await fetch("/api/chat/group/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupId: selection.groupId,
          content: groupInput.trim(),
          ...(replyTarget ? { replyTo: replyTarget } : {}),
        }),
      });
      if (res.ok) {
        setGroupInput("");
        setReplyTarget(null);
        await loadGroupMessages(selection.groupId);
      }
    } finally {
      setGroupSending(false);
    }
  };

  const deleteGroupMessage = async (id: string) => {
    if (selection.type !== "group") return;
    await fetch(`/api/chat/group/messages?groupId=${encodeURIComponent(selection.groupId)}&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadGroupMessages(selection.groupId);
  };

  const editGroupMessage = async (id: string, content: string) => {
    if (selection.type !== "group") return;
    await fetch("/api/chat/group/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: selection.groupId, id, content }),
    });
    await loadGroupMessages(selection.groupId);
  };

  const joinGroup = async (groupId: string) => {
    const res = await fetch("/api/chat/group/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId }),
    });
    if (res.ok) { await loadGroups(); setSelection({ type: "group", groupId }); }
    else {
      const d = await res.json().catch(() => ({}));
      void showNotice({ title: "Couldn't join", message: d?.error ?? "Could not join" });
    }
  };

  const leaveGroup = async (groupId: string) => {
    if (!(await askConfirm({ title: "Leave group?", message: "Leave this group?", confirmLabel: "Leave" }))) return;
    await fetch(`/api/chat/group/join?groupId=${encodeURIComponent(groupId)}`, { method: "DELETE" });
    await loadGroups();
    setSelection({ type: "tgv" });
  };

  useEffect(() => {
    if (selection.type !== "group") return;
    loadGroupMessages(selection.groupId);
    const id = setInterval(() => loadGroupMessages(selection.groupId), 10_000);
    return () => clearInterval(id);
  }, [selection, loadGroupMessages]);

  useEffect(() => {
    if (selection.type === "group") {
      groupBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [groupMessages, selection]);

  // hydrate row meta from localStorage once, then overlay server pins
  useEffect(() => {
    setRowMeta(loadRowMeta());
    (async () => {
      try {
        const res = await fetch("/api/chat/pin");
        if (!res.ok) return;
        const d = await res.json();
        const pins: ServerPin[] = Array.isArray(d.pins) ? d.pins : [];
        setRowMeta((prev) => {
          const next: Record<string, RowMetaEntry> = { ...prev };
          for (const k of Object.keys(next)) {
            if (next[k]?.pinned) next[k] = { ...next[k], pinned: false };
          }
          for (const p of pins) {
            const rk = pinToRowKey(p);
            if (!rk) continue;
            next[rk] = { ...(next[rk] ?? {}), pinned: true };
          }
          return next;
        });
      } catch { /* offline — localStorage cache stands in */ }
    })();
  }, []);

  // persist row meta on every change
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ROW_META_KEY, JSON.stringify(rowMeta));
  }, [rowMeta]);

  const patchRowMeta = useCallback((key: string, patch: Partial<RowMetaEntry>) => {
    if (patch.pinned !== undefined) {
      const target = rowKeyToPinTarget(key);
      if (target) {
        (async () => {
          try {
            if (patch.pinned) {
              await fetch("/api/chat/pin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ chatId: target.chatId, menu: target.menu, scope: "user" }),
              });
            } else {
              await fetch(`/api/chat/pin?chatId=${encodeURIComponent(target.chatId)}&scope=user`, { method: "DELETE" });
            }
          } catch { /* best-effort; local state still flips */ }
        })();
      }
    }
    setRowMeta((prev) => {
      const current = prev[key] ?? {};
      const next = { ...current, ...patch };
      // drop empty/falsy defaults so the map stays tidy
      if (!next.pinned) delete next.pinned;
      if (!next.archived) delete next.archived;
      if (!next.markedUnread) delete next.markedUnread;
      if (!next.blocked) delete next.blocked;
      if (!next.deleted) delete next.deleted;
      if (!next.muteUntil || (typeof next.muteUntil === "number" && next.muteUntil <= Date.now())) delete next.muteUntil;
      if (Object.keys(next).length === 0) {
        const out = { ...prev };
        delete out[key];
        return out;
      }
      return { ...prev, [key]: next };
    });
  }, []);

  const exportChannel = useCallback((filename: string, payload: unknown) => {
    try {
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      void showNotice({ title: "Export failed", message: e instanceof Error ? e.message : "Export failed" });
    }
  }, []);

  useEffect(() => {
    if (!rowHoverMenu) return;
    const onClick = () => { setRowHoverMenu(null); setMuteSubmenuFor(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setRowHoverMenu(null); setMuteSubmenuFor(null); } };
    window.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [rowHoverMenu]);

  useEffect(() => {
    if (!onlineOverflowOpen) return;
    const onClick = () => setOnlineOverflowOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOnlineOverflowOpen(false); };
    window.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [onlineOverflowOpen]);

  useEffect(() => {
    loadGroups();
    const id = setInterval(loadGroups, 15_000);
    return () => clearInterval(id);
  }, [loadGroups]);

  useEffect(() => {
    if (!popout) return;
    if (popoutPeer) {
      const p = profiles.find((pr) => pr.username === popoutPeer);
      if (p) setSelection({ type: "dm", peer: p });
    } else if (popoutGroup) {
      const g = groups.find((gg) => gg.id === popoutGroup);
      if (g) setSelection({ type: "group", groupId: popoutGroup });
    }
  }, [popout, popoutPeer, popoutGroup, profiles, groups]);

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/chat?limit=100");
      if (!res.ok) return;
      const d = await res.json();
      const msgs: ChatMessage[] = d.messages ?? [];
      setMessages(msgs);
      setStoragePercent(d.storagePercent ?? 0);
      if (!open && lastSeenId.current) {
        const idx = msgs.findIndex((m) => m.id === lastSeenId.current);
        const newCount = idx === -1 ? msgs.length : msgs.length - idx - 1;
        setUnread(newCount > 0 ? newCount : 0);
      } else if (!open && msgs.length > seenCount.current) {
        setUnread(msgs.length - seenCount.current);
      }
    } catch { /* ignore */ }
  }, [open]);

  useEffect(() => {
    loadMessages();
    const id = setInterval(loadMessages, 10_000);
    return () => clearInterval(id);
  }, [loadMessages]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      seenCount.current = messages.length;
      const latest = messages[messages.length - 1];
      if (latest) {
        lastSeenId.current = latest.id;
        try { localStorage.setItem("tgv_chat_last_seen_id", latest.id); } catch { /* ignore */ }
      }
      setUnread(0);
    }
  }, [messages, open]);

  const loadDmMessages = useCallback(async (peerUsername: string) => {
    const res = await fetch(`/api/chat/dm?with=${peerUsername}`).then((r) => r.json()).catch(() => ({ messages: [] }));
    setDmMessages(res.messages ?? []);
    // Mark incoming messages read automatically while the DM is open
    fetch("/api/chat/mark-read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "dm", peer: peerUsername }),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (selection.type !== "dm") return;
    const peerUsername = selection.peer.username;
    loadDmMessages(peerUsername);
    const id = setInterval(() => loadDmMessages(peerUsername), 10_000);
    return () => clearInterval(id);
  }, [selection, loadDmMessages]);

  useEffect(() => {
    if (selection.type === "dm") {
      dmBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [dmMessages, selection]);

  useEffect(() => {
    if (!open) return;
    const context = selection.type === "dm"
      ? `dm:${selection.peer.username}`
      : selection.type === "group"
        ? `group:${selection.groupId}`
        : "chat";
    const poll = () => {
      fetch(`/api/chat/typing?context=${encodeURIComponent(context)}`)
        .then((r) => r.json())
        .then((d) => setTypers(d.typers ?? []))
        .catch(() => {});
    };
    poll();
    const id = setInterval(poll, 2000);
    return () => clearInterval(id);
  }, [open, selection]);

  const signalTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingSentRef.current < 2000) return;
    lastTypingSentRef.current = now;
    const context = selection.type === "dm"
      ? `dm:${selection.peer.username}`
      : selection.type === "group"
        ? `group:${selection.groupId}`
        : "chat";
    fetch("/api/chat/typing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context }),
    }).catch(() => {});
  }, [selection]);

  const saveSettings = (s: ChatSettings) => {
    setSettings(s);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  };

  const onTabMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    startTabY.current = e.clientY;
    startTabPos.current = tabY;
    didDrag.current = false;

    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientY - startTabY.current;
      if (Math.abs(delta) > 4) didDrag.current = true;
      if (didDrag.current) {
        const next = Math.max(40, Math.min(window.innerHeight - 100, startTabPos.current + delta));
        setTabY(next);
      }
    };
    const onUp = () => {
      if (!didDrag.current) setOpen((p) => !p);
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.body.style.cursor = "ns-resize";
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [tabY]);

  const onResizeStart = useCallback((e: React.MouseEvent) => {
    resizing.current = true;
    startX.current = e.clientX;
    startW.current = width;
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";

    const onMove = (ev: MouseEvent) => {
      if (!resizing.current) return;
      const rawDelta = ev.clientX - startX.current;
      const delta = anchor === "right" ? -rawDelta : rawDelta;
      const newW = Math.min(maxW, Math.max(MIN_W, startW.current + delta));
      setWidth(newW);
    };
    const onUp = () => {
      resizing.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [width, maxW, anchor, setWidth]);

  const [sidebarDragging, setSidebarDragging] = useState(false);
  const beginSidebarResize = useCallback((startX: number, touch: boolean) => {
    const startWpx = sidebarWidth;
    let moved = false;
    let autoCollapsed = false;
    const commit = (clientX: number) => {
      const dx = clientX - startX;
      if (!moved && Math.abs(dx) < DTOG_CLICK_SLOP) return false;
      if (!moved) {
        moved = true;
        setSidebarDragging(true);
        if (!touch) {
          document.body.style.cursor = "col-resize";
          document.body.style.userSelect = "none";
        }
      }
      const raw = startWpx + dx;
      if (raw < SIDEBAR_COLLAPSE_AT) {
        autoCollapsed = true;
        setSidebarCollapsed(true);
        cleanup();
        setSidebarDragging(false);
        return true;
      }
      const next = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, raw));
      setSidebarWidth(next);
      return false;
    };
    const onMoveMouse = (ev: MouseEvent) => { commit(ev.clientX); };
    const onMoveTouch = (ev: TouchEvent) => {
      const t = ev.touches[0];
      if (!t) return;
      if (commit(t.clientX) || moved) ev.preventDefault();
    };
    const onUp = () => {
      cleanup();
      setSidebarDragging(false);
      if (!moved && !autoCollapsed) setSidebarCollapsed(true);
    };
    const cleanup = () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMoveMouse);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMoveTouch);
      window.removeEventListener("touchend", onUp);
      window.removeEventListener("touchcancel", onUp);
    };
    if (touch) {
      window.addEventListener("touchmove", onMoveTouch, { passive: false });
      window.addEventListener("touchend", onUp);
      window.addEventListener("touchcancel", onUp);
    } else {
      window.addEventListener("mousemove", onMoveMouse);
      window.addEventListener("mouseup", onUp);
    }
  }, [sidebarWidth]);

  const onSidebarResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    beginSidebarResize(e.clientX, false);
  }, [beginSidebarResize]);

  const onSidebarResizeTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    beginSidebarResize(t.clientX, true);
  }, [beginSidebarResize]);

  const sendMessage = async () => {
    if ((!input.trim() && !uploadFile) || sending) return;
    setSending(true);
    try {
      if (uploadFile) {
        setUploading(true);
        const fd = new FormData();
        fd.append("file", uploadFile);
        fd.append("chatId", "group");
        if (input.trim()) fd.append("content", input.trim());
        if (replyTarget) fd.append("replyTo", JSON.stringify(replyTarget));
        const res = await fetch("/api/chat/upload", { method: "POST", body: fd });
        if (res.ok) { setInput(""); setUploadFile(null); setReplyTarget(null); await loadMessages(); }
        setUploading(false);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: input.trim(),
            ...(replyTarget ? { replyTo: replyTarget } : {}),
          }),
        });
        if (res.ok) { setInput(""); setReplyTarget(null); await loadMessages(); }
      }
    } finally { setSending(false); }
  };

  const sendVoice = async (blob: Blob, mime: string, durationMs: number) => {
    if (!isTGV || sending) return;
    const extFromMime = mime.includes("webm") ? "webm" : mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : "webm";
    const file = new File([blob], `voice_${Date.now()}.${extFromMime}`, { type: mime || "audio/webm" });
    setSending(true);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("chatId", "group");
      fd.append("content", `Voice memo · ${Math.round(durationMs / 1000)}s`);
      if (replyTarget) fd.append("replyTo", JSON.stringify(replyTarget));
      const res = await fetch("/api/chat/upload", { method: "POST", body: fd });
      if (res.ok) {
        setReplyTarget(null);
        await loadMessages();
      }
    } finally {
      setSending(false);
      setUploading(false);
    }
  };

  const sendStandaloneFile = useCallback(async (file: File) => {
    if (sending) return;
    setSending(true);
    setUploading(true);
    try {
      if (selection.type === "dm") {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("to", selection.peer.username);
        const res = await fetch("/api/chat/dm/upload", { method: "POST", body: fd });
        if (res.ok && selection.type === "dm") await loadDmMessages(selection.peer.username);
      } else if (selection.type === "group") {
        setUploadFile(file);
      } else {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("chatId", "group");
        const res = await fetch("/api/chat/upload", { method: "POST", body: fd });
        if (res.ok) await loadMessages();
      }
    } finally {
      setSending(false);
      setUploading(false);
    }
  }, [sending, selection, loadDmMessages, loadMessages]);

  const pendingConversionSubsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const active = pendingConversionSubsRef.current;
    const toSubscribe = pendingConversions.filter(
      (p) => !p.done && !p.resultFile && !p.error && !active.has(p.jobId)
    );
    const eventSources: EventSource[] = [];
    for (const p of toSubscribe) {
      const jobId = p.jobId;
      active.add(jobId);
      const es = new EventSource(`/api/chat/convert/video/progress?jobId=${jobId}`);
      eventSources.push(es);
      es.onmessage = (e) => {
        try {
          const d = JSON.parse(e.data);
          if (d.error) {
            es.close();
            active.delete(jobId);
            setPendingConversions((prev) => prev.map((c) => c.jobId === jobId ? { ...c, error: d.error, done: true } : c));
            return;
          }
          setPendingConversions((prev) => prev.map((c) => {
            if (c.jobId !== jobId) return c;
            const next = { ...c, percent: d.percent ?? c.percent };
            if (d.done) next.done = true;
            return next;
          }));
          if (d.done) {
            es.close();
            active.delete(jobId);
            (async () => {
              try {
                const res = await fetch(`/api/chat/convert/video/result?jobId=${jobId}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const blob = await res.blob();
                setPendingConversions((prev) => prev.map((c) => {
                  if (c.jobId !== jobId) return c;
                  const ext = c.format === "gif" ? ".gif" : c.format === "vp9" ? ".webm" : ".mp4";
                  const baseName = c.fileName.replace(/\.[^.]+$/, "");
                  const outFile = new File([blob], `${baseName}-converted${ext}`, { type: blob.type });
                  return { ...c, resultFile: outFile, pulse: Date.now() };
                }));
              } catch (err) {
                setPendingConversions((prev) => prev.map((c) => c.jobId === jobId ? { ...c, error: err instanceof Error ? err.message : "Result fetch failed" } : c));
              }
            })();
          }
        } catch { /* ignore */ }
      };
      es.onerror = () => { es.close(); active.delete(jobId); };
    }
    return () => { for (const es of eventSources) es.close(); };
  }, [pendingConversions]);

  const handleMinimizeConversion = useCallback((info: MinimizedConversionInfo) => {
    setPendingConversions((prev) => {
      if (prev.some((c) => c.jobId === info.jobId)) return prev;
      return [
        ...prev,
        {
          jobId: info.jobId,
          format: info.format,
          fileName: info.fileName,
          thumbUrl: info.thumbUrl,
          percent: info.percent,
          done: false,
          resultFile: null,
          error: null,
          pulse: Date.now(),
        },
      ];
    });
  }, []);

  const cancelPendingConversion = useCallback(async (jobId: string) => {
    const target = pendingConversions.find((c) => c.jobId === jobId);
    if (!target) return;
    if (!target.done) {
      try { await fetch(`/api/chat/convert/video/cancel?jobId=${jobId}`, { method: "POST" }); }
      catch { /* ignore */ }
    }
    pendingConversionSubsRef.current.delete(jobId);
    setPendingConversions((prev) => prev.filter((c) => c.jobId !== jobId));
  }, [pendingConversions]);

  const sendPendingConversion = useCallback(async (jobId: string) => {
    const target = pendingConversions.find((c) => c.jobId === jobId);
    if (!target?.resultFile) return;
    await sendStandaloneFile(target.resultFile);
    pendingConversionSubsRef.current.delete(jobId);
    setPendingConversions((prev) => prev.filter((c) => c.jobId !== jobId));
  }, [pendingConversions, sendStandaloneFile]);

  const deleteMessage = async (id: string) => {
    await fetch(`/api/chat?id=${id}`, { method: "DELETE" });
    await loadMessages();
  };

  const editMessage = async (id: string, content: string) => {
    await fetch("/api/chat", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, content }) });
    await loadMessages();
  };

  const reactTgv = async (messageId: string, emoji: string) => {
    await fetch("/api/chat/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "tgv", messageId, emoji }),
    });
    await loadMessages();
  };

  const reactDm = async (messageId: string, emoji: string, withUser: string) => {
    await fetch("/api/chat/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "dm", messageId, emoji, with: withUser }),
    });
    await loadDmMessages(withUser);
  };

  const reactGroup = async (messageId: string, emoji: string, groupId: string) => {
    await fetch("/api/chat/react", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "group", messageId, emoji, groupId }),
    });
    await loadGroupMessages(groupId);
  };

  const clearChat = async () => {
    setShowClearConfirm(true);
  };

  const doClearMine = async () => {
    const body: Record<string, string> = {};
    if (selection.type === "dm") { body.scope = "dm"; body.peer = selection.peer.username; }
    else if (selection.type === "group") { body.scope = "group"; body.groupId = selection.groupId; }
    else { body.scope = "tgv"; }
    await fetch("/api/chat/clear-mine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setShowClearConfirm(false);
    if (selection.type === "dm") await loadDmMessages(selection.peer.username);
    else if (selection.type === "group") await loadGroupMessages(selection.groupId);
    else await loadMessages();
  };

  const doClearGlobal = async () => {
    if (selection.type === "dm") {
      await fetch("/api/chat/dm/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peer: selection.peer.username }),
      });
      setShowClearConfirm(false);
      await loadDmMessages(selection.peer.username);
      return;
    }
    if (selection.type === "group") {
      await fetch("/api/chat/group/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: selection.groupId, patch: { op: "truncateMessages" } }),
      });
      setShowClearConfirm(false);
      await loadGroupMessages(selection.groupId);
      return;
    }
    await fetch("/api/chat/clear", { method: "POST" });
    setShowClearConfirm(false);
    await loadMessages();
  };

  const sendDm = async () => {
    if (!dmInput.trim() || dmSending || selection.type !== "dm") return;
    const peer = selection.peer;
    setDmSending(true);
    try {
      await fetch("/api/chat/dm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: peer.username,
          content: dmInput.trim(),
          ...(replyTarget ? { replyTo: replyTarget } : {}),
        }),
      });
      setDmInput("");
      setReplyTarget(null);
      await loadDmMessages(peer.username);
    } finally { setDmSending(false); }
  };

  const deleteDm = async (id: string) => {
    if (selection.type !== "dm") return;
    const peer = selection.peer;
    await fetch(`/api/chat/dm?id=${id}&with=${peer.username}`, { method: "DELETE" });
    await loadDmMessages(peer.username);
  };

  const editDm = async (id: string, content: string) => {
    if (selection.type !== "dm") return;
    const peer = selection.peer;
    await fetch("/api/chat/dm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, with: peer.username, content }),
    });
    await loadDmMessages(peer.username);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setUploadFile(f);
    e.target.value = "";
  };

  const peer = selection.type === "dm" ? selection.peer : null;
  const isTGV = selection.type === "tgv";

  // ── Calls ──────────────────────────────────────────────────────────────
  const buildChannelForSelection = useCallback((): RingChannel | null => {
    if (selection.type === "dm" && currentUser) {
      const id = [currentUser, selection.peer.username].sort().join("_");
      return { type: "dm", id, name: selection.peer.displayName };
    }
    if (selection.type === "group") {
      const g = groups.find(x => x.id === selection.groupId);
      if (!g) return null;
      return { type: "group", id: g.id, name: g.name };
    }
    return null;
  }, [selection, currentUser, groups]);

  const [callInitialVideo, setCallInitialVideo] = useState(true);

  const startCallWithVideo = useCallback(async (video: boolean) => {
    const channel = buildChannelForSelection();
    if (!channel) return;
    setCallInitialVideo(video);
    try {
      await fetch("/api/chat/ring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
    } catch { /* non-fatal — caller still joins the room */ }
    setActiveCall({ channel, mode: "active", ringing: true });
  }, [buildChannelForSelection]);

  const leaveCall = useCallback(async () => {
    const current = activeCall;
    setActiveCall(null);
    if (!current) return;
    if (current.ringing && current.channel.type !== "session") {
      try {
        await fetch("/api/chat/ring", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: current.channel, action: "cancel" }),
        });
      } catch { /* ignore */ }
    }
  }, [activeCall]);

  // Once any remote peer joins, the ring is resolved server-side.
  // We don't know that from here, so we clear the "ringing" flag after 3s
  // as a best-effort — the UI mostly cares so that leaveCall() knows whether
  // to send a cancel.
  useEffect(() => {
    if (!activeCall?.ringing) return;
    const t = setTimeout(() => {
      setActiveCall(c => (c ? { ...c, ringing: false } : c));
    }, 3000);
    return () => clearTimeout(t);
  }, [activeCall?.ringing, activeCall?.channel.id]);

  // Handoff from IncomingCallToast (ClientShell dispatches tgv-call-accept).
  useEffect(() => {
    function onAccept(e: Event) {
      const ce = e as CustomEvent<{ channel: RingChannel; mode: "active" | "observer" }>;
      if (!ce.detail) return;
      const { channel, mode } = ce.detail;
      if (channel.type === "session") return; // SessionsDrawer handles those
      setCallInitialVideo(mode === "active");
      setActiveCall({ channel, mode, ringing: false });
      if (channel.type === "dm") {
        const parts = channel.id.split("_");
        const peerName = parts.find(u => u !== currentUser);
        const p = profiles.find(x => x.username === peerName);
        if (p) setSelection({ type: "dm", peer: p });
      } else if (channel.type === "group") {
        setSelection({ type: "group", groupId: channel.id });
      }
    }
    window.addEventListener("tgv-call-accept", onAccept as EventListener);
    return () => window.removeEventListener("tgv-call-accept", onAccept as EventListener);
  }, [currentUser, profiles]);

  // If the user changes channels while on a call, drop the call.
  useEffect(() => {
    if (!activeCall) return;
    const expected = buildChannelForSelection();
    if (!expected || expected.id !== activeCall.channel.id || expected.type !== activeCall.channel.type) {
      void leaveCall();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection.type, selection]);

  const flipAnchor = () => setAnchor((p) => (p === "left" ? "right" : "left"));
  const stackZ = 60 + Math.max(0, stackPosition) * 2;
  const closedTransform = anchor === "right" ? "translateX(100%)" : "translateX(-100%)";
  const flipTitle = anchor === "left" ? "Mirror to right edge" : "Mirror to left edge";

  return (
    <>
      {/* ── Side tab pill — DTog-style handle, floats to drawer's outer edge when open */}
      {!popout && !hideKnob && (
      <Tooltip label={open ? "Close chat" : "Open chat"}>
      <SideTab
        {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
        onMouseDown={onTabMouseDown}
        aria-label={open ? "Close chat" : "Open chat"}
        $open={open}
        $anchor={anchor}
        $openOffset={open ? `min(${width}px, 85vw)` : "0"}
        style={{
          top: tabY,
          zIndex: open ? stackZ + 1 : 100,
          background: open
            ? `rgba(${rgb.green}, 0.25)`
            : unread > 0
              ? `rgba(${rgb.green}, 0.22)`
              : `rgba(${rgb.green}, 0.12)`,
          boxShadow: open
            ? `2px 0 14px rgba(${rgb.green}, 0.35)`
            : unread > 0
              ? `2px 0 14px rgba(${rgb.green}, 0.35)`
              : `2px 0 10px rgba(${rgb.green}, 0.18)`,
        }}
      >
        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <DrawerChatsIcon size={16} />
          {!open && unread > 0 && (
            <UnreadBadge>{unread > 9 ? "9+" : unread}</UnreadBadge>
          )}
        </span>
        <DrawerTabLabel>Chat</DrawerTabLabel>
      </SideTab>
      </Tooltip>
      )}

      {/* ── Drawer ────────────────────────────────────────────────── */}
      <Panel
        {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
        $anchor={anchor}
        style={popout ? {
          width: "100vw",
          maxWidth: "100vw",
          transform: "none",
          boxShadow: "none",
          borderRight: "none",
        } : {
          width,
          transform: open ? "translateX(0)" : closedTransform,
          transition: resizing.current ? "none" : "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: open
            ? (anchor === "right" ? "-12px 0 60px rgba(0,0,0,0.7)" : "12px 0 60px rgba(0,0,0,0.7)")
            : "none",
          zIndex: stackZ,
        }}
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <Header>
          <TitleWrap>
            <TitleChatIcon size={14} />
            <TitleText>TGV Chat</TitleText>
          </TitleWrap>

          {isTGV && (() => {
            const onlineProfiles = profiles
              .filter((p) => {
                if (p.username === currentUser) return false;
                return presence.find((pr) => pr.sysUser === p.username)?.online ?? false;
              })
              .sort((a, b) => a.displayName.localeCompare(b.displayName));
            const showOverflow = onlineProfiles.length > 2;
            const visibleChips = showOverflow ? [] : onlineProfiles;
            const overflowUsers = showOverflow ? onlineProfiles : [];
            return (
              <AvatarChips onClick={(e) => e.stopPropagation()}>
                {visibleChips.map((p) => (
                  <Tooltip key={p.username} label={p.displayName}>
                  <span
                    aria-label={p.displayName}
                    style={{ flexShrink: 0, cursor: "pointer" }}
                    onClick={() => { setSelection({ type: "dm", peer: p }); setDmMessages([]); }}
                  >
                    <UserAvatar profile={p} size={20} />
                  </span>
                  </Tooltip>
                ))}
                {showOverflow && (
                  <div style={{ position: "relative" }}>
                    <Tooltip label={`${overflowUsers.length} online`}>
                    <OnlineOverflowBtn
                      $open={onlineOverflowOpen}
                      onClick={() => setOnlineOverflowOpen((p) => !p)}
                      aria-label={`${overflowUsers.length} online`}
                    >
                      <MembersIcon size={12} />
                      <span>{overflowUsers.length}</span>
                    </OnlineOverflowBtn>
                    </Tooltip>
                    {onlineOverflowOpen && (
                      <OnlineOverflowMenu onClick={(e) => e.stopPropagation()}>
                        {overflowUsers.map((p) => (
                          <OnlineOverflowItem
                            key={p.username}
                            $accent={p.accentColor}
                            onClick={() => {
                              setSelection({ type: "dm", peer: p });
                              setDmMessages([]);
                              setOnlineOverflowOpen(false);
                            }}
                          >
                            <span style={{ position: "relative", display: "block", flexShrink: 0 }}>
                              <UserAvatar profile={p} size={22} />
                              <OnlinePresenceDot $online />
                            </span>
                            <span>{p.displayName}</span>
                          </OnlineOverflowItem>
                        ))}
                      </OnlineOverflowMenu>
                    )}
                  </div>
                )}
              </AvatarChips>
            );
          })()}

          <Tooltip
            accent={colors.green}
            label={
              selection.type === "dm" ? "Clear this DM for me"
              : selection.type === "group" ? "Clear this group for me"
              : "Clear chat"
            }
          >
            <ControlBtn onClick={clearChat}>
              <TrashIcon size={14} />
            </ControlBtn>
          </Tooltip>

          <Tooltip accent={colors.green} label="Settings">
            <ControlBtn onClick={() => setShowSettingsModal(true)}>
              <svg viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 10.5A2.5 2.5 0 1 1 8 5.5a2.5 2.5 0 0 1 0 5zm5.29-2.77a5.07 5.07 0 0 0 .04-.73 5 5 0 0 0-.04-.73l1.57-1.23a.38.38 0 0 0 .09-.48l-1.49-2.57a.37.37 0 0 0-.45-.16l-1.85.74a5.4 5.4 0 0 0-1.26-.73L9.67.37A.36.36 0 0 0 9.31 0H6.69a.36.36 0 0 0-.36.37l-.27 1.97a5.4 5.4 0 0 0-1.26.73l-1.85-.74a.37.37 0 0 0-.45.16L1.05 4.86a.37.37 0 0 0 .09.48l1.57 1.23c-.03.24-.04.48-.04.73s.01.49.04.73L1.14 9.26a.37.37 0 0 0-.09.48l1.49 2.57c.09.16.28.22.45.16l1.85-.74c.39.28.82.52 1.26.73l.27 1.97c.05.2.24.37.45.37H9.3c.21 0 .4-.17.45-.37l.27-1.97a5.4 5.4 0 0 0 1.26-.73l1.85.74c.17.06.36 0 .45-.16l1.49-2.57a.37.37 0 0 0-.09-.48l-1.69-1.27z"/>
              </svg>
            </ControlBtn>
          </Tooltip>

          <Tooltip accent={colors.green} label="Open in new window">
            <ControlBtn
              onClick={() => {
                const w = window.screen.width * 0.8;
                const h = window.screen.height * 0.85;
                const left = (window.screen.width - w) / 2;
                const top  = (window.screen.height - h) / 2;
                window.open("/dashboard/chat?popout=1", "tgv-chat-drawer", `width=${w},height=${h},left=${left},top=${top}`);
              }}
            >
              ⧉
            </ControlBtn>
          </Tooltip>

          {!popout && (
            <>
              <Tooltip accent={colors.green} label={flipTitle}>
                <ControlBtn onClick={flipAnchor} aria-label={flipTitle}>⇄</ControlBtn>
              </Tooltip>
              <Tooltip accent={colors.green} label="Close (Esc)">
                <NeonX accent="green" onClick={() => setOpen(false)} title="Close (Esc)" />
              </Tooltip>
            </>
          )}
        </Header>

        <Body>
          {/* ── Mobile WhatsApp-style list view ─────────────────── */}
          {mobileCompact && mobileView === "list" && (() => {
            const q = mobileSearch.trim().toLowerCase();
            type Row =
              | { kind: "tgv"; key: string; name: string; sub: string; pinned: boolean; unread: boolean; online?: boolean; onClick: () => void; avatar: React.ReactNode; accent?: string; meta?: RowMetaEntry }
              | { kind: "dm"; key: string; name: string; sub: string; pinned: boolean; unread: boolean; online: boolean; onClick: () => void; avatar: React.ReactNode; accent?: string; meta?: RowMetaEntry; profile: MemberProfile }
              | { kind: "group"; key: string; name: string; sub: string; pinned: boolean; unread: boolean; onClick: () => void; avatar: React.ReactNode; accent?: string; meta?: RowMetaEntry; group: GroupChat };
            const rows: Row[] = [];

            const matchFilter = (unread: boolean, pinned: boolean, kind: Row["kind"]) => {
              if (mobileFilter === "unread") return unread;
              if (mobileFilter === "favorites") return pinned;
              if (mobileFilter === "groups") return kind === "group";
              return true;
            };

            // TGV Chatroom pseudo-row
            if (!q || "tgv chatroom".includes(q)) {
              const tgvMeta = rowMeta["tgv:all"];
              const tgvUnread = !!tgvMeta?.markedUnread;
              const tgvPinned = !!tgvMeta?.pinned;
              if (matchFilter(tgvUnread, tgvPinned, "tgv") && !tgvMeta?.archived) {
                rows.push({
                  kind: "tgv",
                  key: "tgv:all",
                  name: "TGV Chatroom",
                  sub: "All members",
                  pinned: tgvPinned,
                  unread: tgvUnread,
                  accent: colors.green,
                  avatar: (
                    <span style={{ width: "2.75rem", height: "2.75rem", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: `rgba(${rgb.green}, 0.18)`, color: colors.green, border: `1px solid rgba(${rgb.green}, 0.4)` }}>
                      <ChatIcon size={18} />
                    </span>
                  ),
                  onClick: () => { setSelection({ type: "tgv" }); setMobileView("chat"); },
                });
              }
            }

            // DMs
            profiles
              .filter((p) => p.username !== currentUser)
              .forEach((p) => {
                const rowKey = `u:${p.username}`;
                const meta = rowMeta[rowKey];
                if (meta?.deleted) return;
                if (meta?.archived) return; // archived handled via showArchived section below
                const online = presence.find((pr) => pr.sysUser === p.username)?.online ?? false;
                const unread = !!meta?.markedUnread;
                const pinned = !!meta?.pinned;
                if (!matchFilter(unread, pinned, "dm")) return;
                if (q && !(p.displayName.toLowerCase().includes(q) || p.username.toLowerCase().includes(q))) return;
                rows.push({
                  kind: "dm",
                  key: rowKey,
                  name: p.displayName,
                  sub: p.title || `@${p.username}`,
                  pinned,
                  unread,
                  online,
                  accent: p.accentColor,
                  avatar: <UserAvatar profile={p} size={44} />,
                  meta,
                  profile: p,
                  onClick: () => {
                    setSelection({ type: "dm", peer: p });
                    setDmMessages([]);
                    if (meta?.markedUnread) patchRowMeta(rowKey, { markedUnread: false });
                    setMobileView("chat");
                  },
                });
              });

            // Groups
            groups.forEach((g) => {
              const rowKey = `g:${g.id}`;
              const meta = rowMeta[rowKey];
              if (meta?.archived) return;
              const unread = !!meta?.markedUnread;
              const pinned = !!meta?.pinned;
              if (!matchFilter(unread, pinned, "group")) return;
              if (q && !g.name.toLowerCase().includes(q)) return;
              rows.push({
                kind: "group",
                key: rowKey,
                name: g.name,
                sub: `${(g.memberIds ?? []).length} members`,
                pinned,
                unread,
                accent: colors.green,
                avatar: (
                  <span style={{ width: "2.75rem", height: "2.75rem", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: `rgba(${rgb.green}, 0.14)`, color: colors.green, border: `1px solid rgba(${rgb.green}, 0.28)` }}>
                    <MembersIcon size={18} />
                  </span>
                ),
                meta,
                group: g,
                onClick: () => {
                  setSelection({ type: "group", groupId: g.id });
                  if (meta?.markedUnread) patchRowMeta(rowKey, { markedUnread: false });
                  setMobileView("chat");
                },
              });
            });

            rows.sort((a, b) => {
              // TGV Chatroom is always top of the list — and top of the pinned
              // sub-group when it's also pinned. It's the everyone-channel, so
              // it stays anchored regardless of pin/unread state.
              if (a.kind === "tgv" && b.kind !== "tgv") return -1;
              if (b.kind === "tgv" && a.kind !== "tgv") return 1;
              if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
              if (a.unread !== b.unread) return a.unread ? -1 : 1;
              return a.name.localeCompare(b.name);
            });

            const archivedCount = Object.entries(rowMeta).filter(([, m]) => m.archived).length;

            return (
              <MobileList>
                <MobileListHeader>
                  <MobileTitle>Chat</MobileTitle>
                  <Tooltip accent={colors.green} label="New group">
                    <MobileHeaderBtn $primary onClick={() => setShowCreateGroup(true)} aria-label="New group">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M8 3v10M3 8h10"/>
                      </svg>
                    </MobileHeaderBtn>
                  </Tooltip>
                </MobileListHeader>
                <MobileSearchWrap>
                  <MobileSearchInput
                    placeholder="Search"
                    value={mobileSearch}
                    onChange={(e) => setMobileSearch(e.target.value)}
                  />
                </MobileSearchWrap>
                <MobilePillRow>
                  <MobilePill $active={mobileFilter === "all"} onClick={() => setMobileFilter("all")}>All</MobilePill>
                  <MobilePill $active={mobileFilter === "unread"} onClick={() => setMobileFilter("unread")}>Unread</MobilePill>
                  <MobilePill $active={mobileFilter === "favorites"} onClick={() => setMobileFilter("favorites")}>Favorites</MobilePill>
                  <MobilePill $active={mobileFilter === "groups"} onClick={() => setMobileFilter("groups")}>Groups</MobilePill>
                </MobilePillRow>
                <MobileScroll>
                  {archivedCount > 0 && (
                    <MobileArchivedBar onClick={() => setShowArchived((v) => !v)}>
                      <MobileArchivedIcon><WaArchive/></MobileArchivedIcon>
                      <span style={{ flex: 1 }}>Archived</span>
                      <span style={{ color: colors.green, fontWeight: 600 }}>{archivedCount}</span>
                    </MobileArchivedBar>
                  )}
                  {rows.length === 0 ? (
                    <MobileRowEmpty>No chats match this filter.</MobileRowEmpty>
                  ) : rows.map((r) => {
                    const isActive = (
                      (r.kind === "tgv" && selection.type === "tgv") ||
                      (r.kind === "dm" && selection.type === "dm" && `u:${selection.peer.username}` === r.key) ||
                      (r.kind === "group" && selection.type === "group" && `g:${selection.groupId}` === r.key)
                    );
                    const menuOpen = rowHoverMenu === r.key;
                    const meta = r.meta;
                    const muted = isMuted(meta);
                    return (
                      <MobileRowWrap key={r.key} $active={isActive}>
                        <MobileRow
                          $active={isActive}
                          onClick={(e) => {
                            if (longPressFired.current) { longPressFired.current = false; e.preventDefault(); e.stopPropagation(); return; }
                            if (menuOpen) { setRowHoverMenu(null); setMuteSubmenuFor(null); return; }
                            r.onClick();
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setRowHoverMenu(menuOpen ? null : r.key);
                            setMuteSubmenuFor(null);
                          }}
                          onTouchStart={() => startLongPress(r.key)}
                          onTouchEnd={cancelLongPress}
                          onTouchMove={cancelLongPress}
                          onTouchCancel={cancelLongPress}
                        >
                          <MobileRowAvatar>
                            {r.avatar}
                            {r.kind === "dm" && (r as { online: boolean }).online && (
                              <span style={{ position: "absolute", right: 0, bottom: 0, width: 10, height: 10, borderRadius: "50%", background: colors.green, boxShadow: `0 0 6px rgba(${rgb.green}, 0.6)`, border: "2px solid var(--t-surface, #0a0c12)" }}/>
                            )}
                          </MobileRowAvatar>
                          <MobileRowBody>
                            <MobileRowName $accent={r.accent}>{r.name}</MobileRowName>
                            <MobileRowSub>
                              {r.sub}
                            </MobileRowSub>
                          </MobileRowBody>
                          <MobileRowMeta>
                            {r.pinned && (<Tooltip label="Pinned"><MobileRowDot style={{ background: colors.green }} aria-label="Pinned" /></Tooltip>)}
                            {r.unread && <MobileRowBadge>•</MobileRowBadge>}
                          </MobileRowMeta>
                        </MobileRow>
                        <Tooltip label="Row actions">
                        <MobileMoreBtn
                          $open={menuOpen}
                          onClick={(e) => { e.stopPropagation(); setRowHoverMenu(menuOpen ? null : r.key); setMuteSubmenuFor(null); }}
                          aria-label="Row actions"
                        >
                          <svg width="14" height="14" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                            <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </MobileMoreBtn>
                        </Tooltip>
                        {menuOpen && (
                          <MobileRowMenu onClick={(e) => e.stopPropagation()}>
                            {r.kind === "dm" && (() => {
                              const p = r.profile;
                              return (
                                <>
                                  {isActive && (
                                    <RowHoverMenuItem onClick={() => { setSelection({ type: "tgv" }); setRowHoverMenu(null); }}>
                                      <RowMenuGlyph><WaX/></RowMenuGlyph> Close chat
                                    </RowHoverMenuItem>
                                  )}
                                  <RowHoverMenuItem onClick={() => {
                                    const w = Math.round(window.screen.width * 0.7);
                                    const h = Math.round(window.screen.height * 0.8);
                                    const left = Math.round((window.screen.width - w) / 2);
                                    const top = Math.round((window.screen.height - h) / 2);
                                    window.open(`/dashboard/chat?popout=1&peer=${encodeURIComponent(p.username)}`, `tgv-chat-${p.username}`, `width=${w},height=${h},left=${left},top=${top}`);
                                    setRowHoverMenu(null);
                                  }}>
                                    <RowMenuGlyph><WaPopout/></RowMenuGlyph> Open in New Window
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { markedUnread: !meta?.markedUnread }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaUnread/></RowMenuGlyph> {meta?.markedUnread ? "Mark as read" : "Mark as unread"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { archived: !meta?.archived }); if (isActive) setSelection({ type: "tgv" }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaArchive/></RowMenuGlyph> {meta?.archived ? "Unarchive" : "Archive"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { pinned: !meta?.pinned }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaPin/></RowMenuGlyph> {meta?.pinned ? "Unpin" : "Pin"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={async () => {
                                    if (!(await askConfirm({ title: meta?.blocked ? "Unblock user?" : "Block user?", message: meta?.blocked ? `Unblock ${p.displayName}?` : `Block ${p.displayName}? They won't be able to message you.`, confirmLabel: meta?.blocked ? "Unblock" : "Block" }))) return;
                                    patchRowMeta(r.key, { blocked: !meta?.blocked });
                                    setRowHoverMenu(null);
                                  }}>
                                    <RowMenuGlyph><WaBlock/></RowMenuGlyph> {meta?.blocked ? `Unblock ${p.displayName}` : `Block ${p.displayName}`}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem
                                    $highlight={muteSubmenuFor === r.key}
                                    onMouseEnter={() => setMuteSubmenuFor(r.key)}
                                    onClick={(e) => { e.stopPropagation(); setMuteSubmenuFor((cur) => cur === r.key ? null : r.key); }}
                                  >
                                    <RowMenuGlyph><WaMute/></RowMenuGlyph> {muted ? "Unmute" : "Mute"}
                                    <RowMenuCaret>›</RowMenuCaret>
                                    {muteSubmenuFor === r.key && (
                                      <MuteSubmenu onClick={(e) => e.stopPropagation()}>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 8 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>8 hours</RowHoverMenuItem>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 7 * 24 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>1 week</RowHoverMenuItem>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: "always" }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Always</RowHoverMenuItem>
                                        {muted && (
                                          <>
                                            <RowMenuDivider />
                                            <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: undefined }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Unmute now</RowHoverMenuItem>
                                          </>
                                        )}
                                      </MuteSubmenu>
                                    )}
                                  </RowHoverMenuItem>
                                  <RowMenuDivider />
                                  <RowHoverMenuItem onClick={() => { setContactInfoFor(p.username); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaInfo/></RowMenuGlyph> Contact info
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={async () => {
                                    setRowHoverMenu(null);
                                    try {
                                      const res = await fetch(`/api/chat/dm?with=${encodeURIComponent(p.username)}&limit=1000`);
                                      const data = await res.json().catch(() => ({}));
                                      exportChannel(`dm-${p.username}.json`, { peer: p.username, exportedAt: new Date().toISOString(), messages: data.messages ?? data });
                                    } catch (e) { void showNotice({ title: "Export failed", message: e instanceof Error ? e.message : "Export failed" }); }
                                  }}>
                                    <RowMenuGlyph><WaExport/></RowMenuGlyph> Export chat
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { setSelection({ type: "dm", peer: p }); setDmMessages([]); setShowClearConfirm(true); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaClear/></RowMenuGlyph> Clear chat
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem $danger onClick={async () => {
                                    if (!(await askConfirm({ title: "Delete chat?", message: `Delete this chat with ${p.displayName}? This removes it from your list.`, confirmLabel: "Delete" }))) return;
                                    patchRowMeta(r.key, { deleted: true });
                                    if (isActive) setSelection({ type: "tgv" });
                                    setRowHoverMenu(null);
                                  }}>
                                    <RowMenuGlyph><WaTrash/></RowMenuGlyph> Delete chat
                                  </RowHoverMenuItem>
                                </>
                              );
                            })()}
                            {r.kind === "group" && (() => {
                              const g = r.group;
                              return (
                                <>
                                  <RowHoverMenuItem onClick={() => {
                                    const w = Math.round(window.screen.width * 0.7);
                                    const h = Math.round(window.screen.height * 0.8);
                                    const left = Math.round((window.screen.width - w) / 2);
                                    const top = Math.round((window.screen.height - h) / 2);
                                    window.open(`/dashboard/chat?popout=1&group=${encodeURIComponent(g.id)}`, `tgv-chat-g-${g.id}`, `width=${w},height=${h},left=${left},top=${top}`);
                                    setRowHoverMenu(null);
                                  }}>
                                    <RowMenuGlyph><WaPopout/></RowMenuGlyph> Open in New Window
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { markedUnread: !meta?.markedUnread }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaUnread/></RowMenuGlyph> {meta?.markedUnread ? "Mark as read" : "Mark as unread"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { archived: !meta?.archived }); if (isActive) setSelection({ type: "tgv" }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaArchive/></RowMenuGlyph> {meta?.archived ? "Unarchive" : "Archive"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { pinned: !meta?.pinned }); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaPin/></RowMenuGlyph> {meta?.pinned ? "Unpin" : "Pin"}
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem
                                    $highlight={muteSubmenuFor === r.key}
                                    onMouseEnter={() => setMuteSubmenuFor(r.key)}
                                    onClick={(e) => { e.stopPropagation(); setMuteSubmenuFor((cur) => cur === r.key ? null : r.key); }}
                                  >
                                    <RowMenuGlyph><WaMute/></RowMenuGlyph> {muted ? "Unmute" : "Mute"}
                                    <RowMenuCaret>›</RowMenuCaret>
                                    {muteSubmenuFor === r.key && (
                                      <MuteSubmenu onClick={(e) => e.stopPropagation()}>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 8 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>8 hours</RowHoverMenuItem>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 7 * 24 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>1 week</RowHoverMenuItem>
                                        <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: "always" }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Always</RowHoverMenuItem>
                                        {muted && (
                                          <>
                                            <RowMenuDivider />
                                            <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: undefined }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Unmute now</RowHoverMenuItem>
                                          </>
                                        )}
                                      </MuteSubmenu>
                                    )}
                                  </RowHoverMenuItem>
                                  <RowMenuDivider />
                                  <RowHoverMenuItem onClick={() => { setGroupAdminId(g.id); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaInfo/></RowMenuGlyph> Group info
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={async () => {
                                    setRowHoverMenu(null);
                                    try {
                                      const res = await fetch(`/api/chat/group/messages?groupId=${encodeURIComponent(g.id)}&limit=1000`);
                                      const data = await res.json().catch(() => ({}));
                                      exportChannel(`group-${g.id}.json`, { group: g, exportedAt: new Date().toISOString(), messages: data.messages ?? data });
                                    } catch (e) { void showNotice({ title: "Export failed", message: e instanceof Error ? e.message : "Export failed" }); }
                                  }}>
                                    <RowMenuGlyph><WaExport/></RowMenuGlyph> Export chat
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem onClick={() => { setSelection({ type: "group", groupId: g.id }); setShowClearConfirm(true); setRowHoverMenu(null); }}>
                                    <RowMenuGlyph><WaClear/></RowMenuGlyph> Clear chat
                                  </RowHoverMenuItem>
                                  <RowHoverMenuItem $danger onClick={async () => {
                                    setRowHoverMenu(null);
                                    if (!(await askConfirm({ title: "Exit group?", message: `Exit "${g.name}"? You'll need to be re-added to rejoin.`, confirmLabel: "Exit" }))) return;
                                    await leaveGroup(g.id);
                                  }}>
                                    <RowMenuGlyph><WaExit/></RowMenuGlyph> Exit group
                                  </RowHoverMenuItem>
                                </>
                              );
                            })()}
                            {r.kind === "tgv" && (
                              <>
                                <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { markedUnread: !meta?.markedUnread }); setRowHoverMenu(null); }}>
                                  <RowMenuGlyph><WaUnread/></RowMenuGlyph> {meta?.markedUnread ? "Mark as read" : "Mark as unread"}
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { pinned: !meta?.pinned }); setRowHoverMenu(null); }}>
                                  <RowMenuGlyph><WaPin/></RowMenuGlyph> {meta?.pinned ? "Unpin" : "Pin"}
                                </RowHoverMenuItem>
                                <RowHoverMenuItem
                                  $highlight={muteSubmenuFor === r.key}
                                  onMouseEnter={() => setMuteSubmenuFor(r.key)}
                                  onClick={(e) => { e.stopPropagation(); setMuteSubmenuFor((cur) => cur === r.key ? null : r.key); }}
                                >
                                  <RowMenuGlyph><WaMute/></RowMenuGlyph> {muted ? "Unmute" : "Mute"}
                                  <RowMenuCaret>›</RowMenuCaret>
                                  {muteSubmenuFor === r.key && (
                                    <MuteSubmenu onClick={(e) => e.stopPropagation()}>
                                      <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 8 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>8 hours</RowHoverMenuItem>
                                      <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: Date.now() + 7 * 24 * 60 * 60 * 1000 }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>1 week</RowHoverMenuItem>
                                      <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: "always" }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Always</RowHoverMenuItem>
                                      {muted && (
                                        <>
                                          <RowMenuDivider />
                                          <RowHoverMenuItem onClick={() => { patchRowMeta(r.key, { muteUntil: undefined }); setRowHoverMenu(null); setMuteSubmenuFor(null); }}>Unmute now</RowHoverMenuItem>
                                        </>
                                      )}
                                    </MuteSubmenu>
                                  )}
                                </RowHoverMenuItem>
                              </>
                            )}
                          </MobileRowMenu>
                        )}
                      </MobileRowWrap>
                    );
                  })}
                  {showArchived && archivedCount > 0 && (
                    <>
                      <div style={{ padding: "0.625rem 0.875rem 0.375rem", fontSize: "0.6875rem", color: "var(--t-textGhost)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Archived
                      </div>
                      {profiles.filter((p) => p.username !== currentUser && rowMeta[`u:${p.username}`]?.archived && !rowMeta[`u:${p.username}`]?.deleted).map((p) => (
                        <MobileRow key={`arch-u-${p.username}`} onClick={() => { setSelection({ type: "dm", peer: p }); setDmMessages([]); setMobileView("chat"); }}>
                          <MobileRowAvatar><UserAvatar profile={p} size={44} /></MobileRowAvatar>
                          <MobileRowBody>
                            <MobileRowName $accent={p.accentColor}>{p.displayName}</MobileRowName>
                            <MobileRowSub>Archived · @{p.username}</MobileRowSub>
                          </MobileRowBody>
                        </MobileRow>
                      ))}
                      {groups.filter((g) => rowMeta[`g:${g.id}`]?.archived).map((g) => (
                        <MobileRow key={`arch-g-${g.id}`} onClick={() => { setSelection({ type: "group", groupId: g.id }); setMobileView("chat"); }}>
                          <MobileRowAvatar>
                            <span style={{ width: "2.75rem", height: "2.75rem", borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", background: `rgba(${rgb.green}, 0.14)`, color: colors.green, border: `1px solid rgba(${rgb.green}, 0.28)` }}>
                              <MembersIcon size={18} />
                            </span>
                          </MobileRowAvatar>
                          <MobileRowBody>
                            <MobileRowName>{g.name}</MobileRowName>
                            <MobileRowSub>Archived · {(g.memberIds ?? []).length} members</MobileRowSub>
                          </MobileRowBody>
                        </MobileRow>
                      ))}
                    </>
                  )}
                </MobileScroll>
              </MobileList>
            );
          })()}
          {/* ── Sidebar ──────────────────────────────────────────── */}
          {!sidebarCollapsed && !mobileCompact && (
            <>
              <SidebarBackdrop onClick={() => setSidebarCollapsed(true)} />
              <Sidebar $width={sidebarWidth}>
                <SidebarHeader>
                  <Tooltip label="Collapse sidebar">
                  <SidebarMobileCollapse
                    aria-label="Collapse sidebar"
                    onClick={() => setSidebarCollapsed(true)}
                  >
                    <DTogExpandIcon side="left" size={14} />
                  </SidebarMobileCollapse>
                  </Tooltip>
                  <SidebarTabSwitch>
                    <Tooltip accent={colors.green} label="Show direct-message users">
                      <SidebarTabBtn
                        $active={sidebarTab === "users"}
                        $narrow={sidebarWidth < SIDEBAR_NARROW || mobileCompact}
                        onClick={() => setSidebarTab("users")}
                      >
                        {(sidebarWidth < SIDEBAR_NARROW || mobileCompact) ? (
                          <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="8" cy="5.5" r="2.75"/>
                            <path d="M2.75 13.5c.6-2.4 2.75-3.75 5.25-3.75s4.65 1.35 5.25 3.75"/>
                          </svg>
                        ) : "Users"}
                      </SidebarTabBtn>
                    </Tooltip>
                    <Tooltip accent={colors.green} label="Show group chats">
                      <SidebarTabBtn
                        $active={sidebarTab === "groups"}
                        $narrow={sidebarWidth < SIDEBAR_NARROW || mobileCompact}
                        onClick={() => setSidebarTab("groups")}
                      >
                        {(sidebarWidth < SIDEBAR_NARROW || mobileCompact) ? (
                          <svg width="13" height="11" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="7" cy="5.5" r="2.5"/>
                            <circle cx="14.5" cy="6" r="2"/>
                            <path d="M2 13.5c.5-2.1 2.5-3.3 5-3.3s4.5 1.2 5 3.3"/>
                            <path d="M13 10.25c1.7 0 3.3.9 4.25 3.25"/>
                          </svg>
                        ) : "Groups"}
                      </SidebarTabBtn>
                    </Tooltip>
                  </SidebarTabSwitch>
                  <Tooltip accent={colors.green} label="New group chat">
                    <SidebarPlusBtn
                      onClick={() => setShowCreateGroup(true)}
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                        <path d="M5 1v8M1 5h8"/>
                      </svg>
                    </SidebarPlusBtn>
                  </Tooltip>
                </SidebarHeader>

                <SidebarList
                  onMouseDown={(e) => {
                    if (e.target === e.currentTarget) setSelection({ type: "none" });
                  }}
                >
                  <SidebarRowWrap $active={isTGV}>
                    <Tooltip accent={colors.green} label="TGV Chat">
                      <SidebarRow
                        $active={isTGV}
                        onClick={() => setSelection({ type: "tgv" })}
                      >
                        <TitleChatIcon size={12} />
                        <SidebarRowName>TGV Chat</SidebarRowName>
                        <PinBadge>★</PinBadge>
                      </SidebarRow>
                    </Tooltip>
                  </SidebarRowWrap>

                  {sidebarTab === "users" && profiles
                    .filter((p) => p.username !== currentUser)
                    .filter((p) => {
                      const meta = rowMeta[`u:${p.username}`];
                      if (meta?.deleted) return false;
                      if (meta?.archived) return showArchived;
                      return true;
                    })
                    .slice()
                    .sort((a, b) => {
                      const aMeta = rowMeta[`u:${a.username}`];
                      const bMeta = rowMeta[`u:${b.username}`];
                      if ((aMeta?.pinned ?? false) !== (bMeta?.pinned ?? false)) return aMeta?.pinned ? -1 : 1;
                      const aOn = presence.find((pr) => pr.sysUser === a.username)?.online ?? false;
                      const bOn = presence.find((pr) => pr.sysUser === b.username)?.online ?? false;
                      if (aOn !== bOn) return aOn ? -1 : 1;
                      return a.displayName.localeCompare(b.displayName);
                    })
                    .map((p) => {
                      const online = presence.find((pr) => pr.sysUser === p.username)?.online ?? false;
                      const isActive = selection.type === "dm" && selection.peer.username === p.username;
                      const rowKey = `u:${p.username}`;
                      const meta = rowMeta[rowKey];
                      const muted = isMuted(meta);
                      const menuOpen = rowHoverMenu === rowKey;
                      return (
                        <SidebarRowWrap key={p.username} $active={isActive}>
                          <Tooltip accent={colors.green} label={p.displayName}>
                            <SidebarRow
                              $active={isActive}
                              $accent={p.accentColor}
                              onClick={() => {
                                setSelection({ type: "dm", peer: p });
                                setDmMessages([]);
                                if (meta?.markedUnread) patchRowMeta(rowKey, { markedUnread: false });
                              }}
                            >
                              <UserAvatar profile={p} size={18} />
                              <SidebarRowName>{p.displayName}</SidebarRowName>
                              {meta?.pinned && <PinBadge>★</PinBadge>}
                              {meta?.markedUnread && <PinBadge style={{ color: "#3fb7ff" }}>●</PinBadge>}
                              {muted && <PinBadge style={{ opacity: 0.55 }}>🔕</PinBadge>}
                              <SidebarRowPresence $online={online} />
                            </SidebarRow>
                          </Tooltip>
                          <Tooltip label="More">
                          <RowHoverMenuBtn
                            $open={menuOpen}
                            onClick={(e) => { e.stopPropagation(); setRowHoverMenu(menuOpen ? null : rowKey); setMuteSubmenuFor(null); }}
                            aria-label="More"
                          >
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                              <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </RowHoverMenuBtn>
                          </Tooltip>
                          {menuOpen && (
                            <RowHoverMenu onClick={(e) => e.stopPropagation()}>
                              {isActive && (
                                <RowHoverMenuItem onClick={() => {
                                  setSelection({ type: "tgv" });
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaX/></RowMenuGlyph> Close chat
                                </RowHoverMenuItem>
                              )}
                              <RowHoverMenuItem onClick={() => {
                                const w = Math.round(window.screen.width * 0.7);
                                const h = Math.round(window.screen.height * 0.8);
                                const left = Math.round((window.screen.width - w) / 2);
                                const top = Math.round((window.screen.height - h) / 2);
                                window.open(`/dashboard/chat?popout=1&peer=${encodeURIComponent(p.username)}`, `tgv-chat-${p.username}`, `width=${w},height=${h},left=${left},top=${top}`);
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaPopout/></RowMenuGlyph> Open in New Window
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={() => {
                                patchRowMeta(rowKey, { markedUnread: !meta?.markedUnread });
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaUnread/></RowMenuGlyph> {meta?.markedUnread ? "Mark as read" : "Mark as unread"}
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={() => {
                                patchRowMeta(rowKey, { archived: !meta?.archived });
                                if (isActive) setSelection({ type: "tgv" });
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaArchive/></RowMenuGlyph> {meta?.archived ? "Unarchive" : "Archive"}
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={() => {
                                patchRowMeta(rowKey, { pinned: !meta?.pinned });
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaPin/></RowMenuGlyph> {meta?.pinned ? "Unpin" : "Pin"}
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={async () => {
                                if (!(await askConfirm({ title: meta?.blocked ? "Unblock user?" : "Block user?", message: meta?.blocked ? `Unblock ${p.displayName}?` : `Block ${p.displayName}? They won't be able to message you.`, confirmLabel: meta?.blocked ? "Unblock" : "Block" }))) return;
                                patchRowMeta(rowKey, { blocked: !meta?.blocked });
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaBlock/></RowMenuGlyph> {meta?.blocked ? `Unblock ${p.displayName}` : `Block ${p.displayName}`}
                              </RowHoverMenuItem>
                              <RowHoverMenuItem
                                $highlight={muteSubmenuFor === rowKey}
                                onMouseEnter={() => setMuteSubmenuFor(rowKey)}
                                onClick={(e) => { e.stopPropagation(); setMuteSubmenuFor((cur) => cur === rowKey ? null : rowKey); }}
                              >
                                <RowMenuGlyph><WaMute/></RowMenuGlyph> {muted ? "Unmute" : "Mute"}
                                <RowMenuCaret>›</RowMenuCaret>
                                {muteSubmenuFor === rowKey && (
                                  <MuteSubmenu onClick={(e) => e.stopPropagation()}>
                                    <RowHoverMenuItem onClick={() => {
                                      patchRowMeta(rowKey, { muteUntil: Date.now() + 8 * 60 * 60 * 1000 });
                                      setRowHoverMenu(null); setMuteSubmenuFor(null);
                                    }}>8 hours</RowHoverMenuItem>
                                    <RowHoverMenuItem onClick={() => {
                                      patchRowMeta(rowKey, { muteUntil: Date.now() + 7 * 24 * 60 * 60 * 1000 });
                                      setRowHoverMenu(null); setMuteSubmenuFor(null);
                                    }}>1 week</RowHoverMenuItem>
                                    <RowHoverMenuItem onClick={() => {
                                      patchRowMeta(rowKey, { muteUntil: "always" });
                                      setRowHoverMenu(null); setMuteSubmenuFor(null);
                                    }}>Always</RowHoverMenuItem>
                                    {muted && (
                                      <>
                                        <RowMenuDivider />
                                        <RowHoverMenuItem onClick={() => {
                                          patchRowMeta(rowKey, { muteUntil: undefined });
                                          setRowHoverMenu(null); setMuteSubmenuFor(null);
                                        }}>Unmute now</RowHoverMenuItem>
                                      </>
                                    )}
                                  </MuteSubmenu>
                                )}
                              </RowHoverMenuItem>
                              <RowMenuDivider />
                              <RowHoverMenuItem onClick={() => {
                                setContactInfoFor(p.username);
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaInfo/></RowMenuGlyph> Contact info
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={async () => {
                                setRowHoverMenu(null);
                                try {
                                  const res = await fetch(`/api/chat/dm?with=${encodeURIComponent(p.username)}&limit=1000`);
                                  const data = await res.json().catch(() => ({}));
                                  exportChannel(`dm-${p.username}.json`, { peer: p.username, exportedAt: new Date().toISOString(), messages: data.messages ?? data });
                                } catch (e) { void showNotice({ title: "Export failed", message: e instanceof Error ? e.message : "Export failed" }); }
                              }}>
                                <RowMenuGlyph><WaExport/></RowMenuGlyph> Export chat
                              </RowHoverMenuItem>
                              <RowHoverMenuItem onClick={() => {
                                setSelection({ type: "dm", peer: p });
                                setDmMessages([]);
                                setShowClearConfirm(true);
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaClear/></RowMenuGlyph> Clear chat
                              </RowHoverMenuItem>
                              <RowHoverMenuItem $danger onClick={async () => {
                                if (!(await askConfirm({ title: "Delete chat?", message: `Delete this chat with ${p.displayName}? This removes it from your list.`, confirmLabel: "Delete" }))) return;
                                patchRowMeta(rowKey, { deleted: true });
                                if (isActive) setSelection({ type: "tgv" });
                                setRowHoverMenu(null);
                              }}>
                                <RowMenuGlyph><WaTrash/></RowMenuGlyph> Delete chat
                              </RowHoverMenuItem>
                            </RowHoverMenu>
                          )}
                        </SidebarRowWrap>
                      );
                    })}

                  {sidebarTab === "groups" && (
                    <>
                      {groups
                        .filter((g) => {
                          const meta = rowMeta[`g:${g.id}`];
                          if (meta?.archived) return showArchived;
                          return true;
                        })
                        .slice()
                        .sort((a, b) => {
                          const aMeta = rowMeta[`g:${a.id}`];
                          const bMeta = rowMeta[`g:${b.id}`];
                          if ((aMeta?.pinned ?? false) !== (bMeta?.pinned ?? false)) return aMeta?.pinned ? -1 : 1;
                          return a.name.localeCompare(b.name);
                        })
                        .map((g) => {
                          const isActive = selection.type === "group" && selection.groupId === g.id;
                          const rowKey = `g:${g.id}`;
                          const meta = rowMeta[rowKey];
                          const muted = isMuted(meta);
                          const menuOpen = rowHoverMenu === rowKey;
                          return (
                          <SidebarRowWrap key={g.id} $active={isActive}>
                            <Tooltip accent={colors.green} label={g.name}>
                              <SidebarRow
                                $active={isActive}
                                onClick={() => {
                                  setSelection({ type: "group", groupId: g.id });
                                  if (meta?.markedUnread) patchRowMeta(rowKey, { markedUnread: false });
                                }}
                              >
                                <MembersIcon size={14} />
                                <SidebarRowName>{g.name}</SidebarRowName>
                                {meta?.pinned && <PinBadge>★</PinBadge>}
                                {meta?.markedUnread && <PinBadge style={{ color: "#3fb7ff" }}>●</PinBadge>}
                                {muted && <PinBadge style={{ opacity: 0.55 }}>🔕</PinBadge>}
                              </SidebarRow>
                            </Tooltip>
                            <Tooltip label="More">
                            <RowHoverMenuBtn
                              $open={menuOpen}
                              onClick={(e) => { e.stopPropagation(); setRowHoverMenu(menuOpen ? null : rowKey); setMuteSubmenuFor(null); }}
                              aria-label="More"
                            >
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                                <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </RowHoverMenuBtn>
                            </Tooltip>
                            {menuOpen && (
                              <RowHoverMenu onClick={(e) => e.stopPropagation()}>
                                <RowHoverMenuItem onClick={() => {
                                  const w = Math.round(window.screen.width * 0.7);
                                  const h = Math.round(window.screen.height * 0.8);
                                  const left = Math.round((window.screen.width - w) / 2);
                                  const top = Math.round((window.screen.height - h) / 2);
                                  window.open(`/dashboard/chat?popout=1&group=${encodeURIComponent(g.id)}`, `tgv-chat-g-${g.id}`, `width=${w},height=${h},left=${left},top=${top}`);
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaPopout/></RowMenuGlyph> Open in New Window
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={() => {
                                  patchRowMeta(rowKey, { markedUnread: !meta?.markedUnread });
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaUnread/></RowMenuGlyph> {meta?.markedUnread ? "Mark as read" : "Mark as unread"}
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={() => {
                                  patchRowMeta(rowKey, { archived: !meta?.archived });
                                  if (isActive) setSelection({ type: "tgv" });
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaArchive/></RowMenuGlyph> {meta?.archived ? "Unarchive" : "Archive"}
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={() => {
                                  patchRowMeta(rowKey, { pinned: !meta?.pinned });
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaPin/></RowMenuGlyph> {meta?.pinned ? "Unpin" : "Pin"}
                                </RowHoverMenuItem>
                                <RowHoverMenuItem
                                  $highlight={muteSubmenuFor === rowKey}
                                  onMouseEnter={() => setMuteSubmenuFor(rowKey)}
                                  onClick={(e) => { e.stopPropagation(); setMuteSubmenuFor((cur) => cur === rowKey ? null : rowKey); }}
                                >
                                  <RowMenuGlyph><WaMute/></RowMenuGlyph> {muted ? "Unmute" : "Mute"}
                                  <RowMenuCaret>›</RowMenuCaret>
                                  {muteSubmenuFor === rowKey && (
                                    <MuteSubmenu onClick={(e) => e.stopPropagation()}>
                                      <RowHoverMenuItem onClick={() => {
                                        patchRowMeta(rowKey, { muteUntil: Date.now() + 8 * 60 * 60 * 1000 });
                                        setRowHoverMenu(null); setMuteSubmenuFor(null);
                                      }}>8 hours</RowHoverMenuItem>
                                      <RowHoverMenuItem onClick={() => {
                                        patchRowMeta(rowKey, { muteUntil: Date.now() + 7 * 24 * 60 * 60 * 1000 });
                                        setRowHoverMenu(null); setMuteSubmenuFor(null);
                                      }}>1 week</RowHoverMenuItem>
                                      <RowHoverMenuItem onClick={() => {
                                        patchRowMeta(rowKey, { muteUntil: "always" });
                                        setRowHoverMenu(null); setMuteSubmenuFor(null);
                                      }}>Always</RowHoverMenuItem>
                                      {muted && (
                                        <>
                                          <RowMenuDivider />
                                          <RowHoverMenuItem onClick={() => {
                                            patchRowMeta(rowKey, { muteUntil: undefined });
                                            setRowHoverMenu(null); setMuteSubmenuFor(null);
                                          }}>Unmute now</RowHoverMenuItem>
                                        </>
                                      )}
                                    </MuteSubmenu>
                                  )}
                                </RowHoverMenuItem>
                                <RowMenuDivider />
                                <RowHoverMenuItem onClick={() => {
                                  setGroupAdminId(g.id);
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaInfo/></RowMenuGlyph> Group info
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={async () => {
                                  setRowHoverMenu(null);
                                  try {
                                    const res = await fetch(`/api/chat/group/messages?groupId=${encodeURIComponent(g.id)}&limit=1000`);
                                    const data = await res.json().catch(() => ({}));
                                    exportChannel(`group-${g.id}.json`, { group: g, exportedAt: new Date().toISOString(), messages: data.messages ?? data });
                                  } catch (e) { void showNotice({ title: "Export failed", message: e instanceof Error ? e.message : "Export failed" }); }
                                }}>
                                  <RowMenuGlyph><WaExport/></RowMenuGlyph> Export chat
                                </RowHoverMenuItem>
                                <RowHoverMenuItem onClick={() => {
                                  setSelection({ type: "group", groupId: g.id });
                                  setShowClearConfirm(true);
                                  setRowHoverMenu(null);
                                }}>
                                  <RowMenuGlyph><WaClear/></RowMenuGlyph> Clear chat
                                </RowHoverMenuItem>
                                <RowHoverMenuItem $danger onClick={async () => {
                                  setRowHoverMenu(null);
                                  if (!(await askConfirm({ title: "Exit group?", message: `Exit "${g.name}"? You'll need to be re-added to rejoin.`, confirmLabel: "Exit" }))) return;
                                  await leaveGroup(g.id);
                                }}>
                                  <RowMenuGlyph><WaExit/></RowMenuGlyph> Exit group
                                </RowHoverMenuItem>
                              </RowHoverMenu>
                            )}
                          </SidebarRowWrap>
                          );
                        })}
                    </>
                  )}
                  {(() => {
                    const prefix = sidebarTab === "users" ? "u:" : "g:";
                    const archivedCount = Object.entries(rowMeta).filter(([k, m]) => k.startsWith(prefix) && m.archived).length;
                    if (archivedCount === 0) return null;
                    return (
                      <Tooltip accent={colors.green} label={showArchived ? "Hide archived" : "Show archived"}>
                        <ArchivedToggle
                          $open={showArchived}
                          onClick={() => setShowArchived((p) => !p)}
                        >
                          <RowMenuGlyph><WaArchive/></RowMenuGlyph>
                          {showArchived ? "Hide" : "Show"} archived ({archivedCount})
                        </ArchivedToggle>
                      </Tooltip>
                    );
                  })()}
                </SidebarList>
              </Sidebar>

              <Tooltip accent={colors.green} label="Drag to resize · click to collapse">
                <SidebarDTog
                  onMouseDown={onSidebarResizeStart}
                  onTouchStart={onSidebarResizeTouchStart}
                  $dragging={sidebarDragging}
                >
                  <DTogGrip />
                </SidebarDTog>
              </Tooltip>
            </>
          )}

          {(!mobileCompact || mobileView === "chat") && (
          <ConvPane>
            {sidebarCollapsed && !mobileCompact && (
              <Tooltip accent={colors.green} label="Show sidebar">
                <DTogTab
                  onClick={() => setSidebarCollapsed(false)}
                >
                  <DTogExpandIcon side="left" />
                </DTogTab>
              </Tooltip>
            )}

            {selection.type === "none" && (
              <EmptyChat>
                <EmptyIcon>💬</EmptyIcon>
                <EmptyText>Select a chat to begin</EmptyText>
              </EmptyChat>
            )}

            {/* ── Chat header row (peer / group / TGV) ────────── */}
            {(() => {
              const isDM = selection.type === "dm" && !!peer;
              const isGroup = selection.type === "group";
              const activeGroup = isGroup ? groups.find((g) => g.id === selection.groupId) : undefined;
              if (!isTGV && !isDM && !isGroup) return null;

              const accent = isDM ? (peer?.accentColor ?? VIOLET)
                : isGroup ? colors.green
                : colors.green;

              const members: MemberProfile[] = isGroup && activeGroup
                ? (activeGroup.memberIds ?? [])
                    .map((username) => profiles.find((p) => p.username === username))
                    .filter((p): p is MemberProfile => !!p)
                : isTGV
                ? profiles
                : isDM && peer
                ? [peer]
                : [];
              const filteredMembers = headerMemberQuery
                ? members.filter((m) =>
                    m.displayName.toLowerCase().includes(headerMemberQuery.toLowerCase()) ||
                    m.username.toLowerCase().includes(headerMemberQuery.toLowerCase()))
                : members;
              const showSearch = members.length > 4;

              const closeHeaderMenu = () => {
                setHeaderMembersOpen(false);
                setHeaderMenuLatched(false);
                setHeaderMemberQuery("");
              };
              const toggleLatch = () => {
                setHeaderMenuLatched((v) => {
                  const next = !v;
                  if (!next) setHeaderMembersOpen(false);
                  else setHeaderMembersOpen(true);
                  return next;
                });
              };

              return (
                <div
                  style={{ position: "relative" }}
                  onMouseEnter={openHeaderMenu}
                  onMouseLeave={scheduleCloseHeaderMenu}
                >
                  <ChatHeaderRow $accent={accent}>
                    {mobileCompact && (
                      <Tooltip label="Back to chats">
                      <MobileBackBtn
                        onClick={() => setMobileView("list")}
                        aria-label="Back to chats"
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M10 3L5 8l5 5"/>
                        </svg>
                      </MobileBackBtn>
                      </Tooltip>
                    )}
                    {isDM && peer ? (
                      <Tooltip label="Chat options">
                      <ChatHeaderLeft
                        $accent={accent}
                        onClick={toggleLatch}
                        aria-label="Chat options"
                      >
                        <UserAvatar profile={peer} size={28} />
                        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, alignItems: "flex-start" }}>
                          <ChatHeaderName>{peer.displayName}</ChatHeaderName>
                          {peer.title && <ChatHeaderSub>{peer.title}</ChatHeaderSub>}
                        </div>
                      </ChatHeaderLeft>
                      </Tooltip>
                    ) : isGroup && activeGroup ? (
                      <Tooltip label="View members">
                      <ChatHeaderLeft
                        $accent={accent}
                        onClick={toggleLatch}
                        aria-label="View members"
                      >
                        <MembersIcon size={18} />
                        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, alignItems: "flex-start" }}>
                          <ChatHeaderName>{activeGroup.name}</ChatHeaderName>
                          <ChatHeaderSub>{(activeGroup.memberIds ?? []).length} members</ChatHeaderSub>
                        </div>
                      </ChatHeaderLeft>
                      </Tooltip>
                    ) : (
                      <Tooltip label="View members">
                      <ChatHeaderLeft
                        $accent={accent}
                        onClick={toggleLatch}
                        aria-label="View members"
                      >
                        <ChatIcon size={18} />
                        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, alignItems: "flex-start" }}>
                          <ChatHeaderName>TGV Chatroom</ChatHeaderName>
                          <ChatHeaderSub>{profiles.length} members</ChatHeaderSub>
                        </div>
                      </ChatHeaderLeft>
                      </Tooltip>
                    )}
                    <ChatHeaderActions>
                      {!isTGV && (
                        <>
                          <Tooltip accent={accent} label={activeCall ? "Leave call" : "Video call"}>
                            <ChatHeaderIconBtn
                              $accent={accent}
                              onClick={() => activeCall ? void leaveCall() : startCallWithVideo(true)}
                              aria-pressed={!!activeCall}
                            >
                              <VideoIcon size={16} />
                            </ChatHeaderIconBtn>
                          </Tooltip>
                          <Tooltip accent={accent} label={activeCall ? "Leave call" : "Voice call"}>
                            <ChatHeaderIconBtn
                              $accent={accent}
                              onClick={() => activeCall ? void leaveCall() : startCallWithVideo(false)}
                              aria-pressed={!!activeCall}
                            >
                              <PhoneIcon size={16} />
                            </ChatHeaderIconBtn>
                          </Tooltip>
                        </>
                      )}
                      <Tooltip accent={accent} label="Close chatroom">
                        <NeonX
                          color={accent}
                          size="row"
                          onClick={() => {
                            setSelection({ type: "none" });
                            if (mobileCompact) setMobileView("list");
                          }}
                          title="Close chatroom"
                        />
                      </Tooltip>
                    </ChatHeaderActions>
                  </ChatHeaderRow>
                  {headerMembersOpen && (
                    <ChatHeaderMemberDropdown
                      $accent={accent}
                      onMouseEnter={openHeaderMenu}
                      onMouseLeave={scheduleCloseHeaderMenu}
                    >
                      {showSearch && (
                        <ChatHeaderMemberSearch
                          $accent={accent}
                          placeholder="Search members…"
                          value={headerMemberQuery}
                          onChange={(e) => setHeaderMemberQuery(e.target.value)}
                        />
                      )}
                      {filteredMembers.length === 0 ? (
                        <div style={{ padding: "0.5rem", fontSize: "0.75rem", opacity: 0.6 }}>
                          No members found.
                        </div>
                      ) : (
                        filteredMembers.map((m) => (
                          <ChatHeaderMemberItem
                            key={m.username}
                            $accent={accent}
                            onClick={() => {
                              if (isDM && peer && m.username === peer.username) return;
                              closeHeaderMenu();
                              setContactInfoFor(m.username);
                            }}
                          >
                            <UserAvatar profile={m} size={22} />
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                              {m.displayName}
                            </span>
                            {m.username === currentUser && (
                              <span style={{ fontSize: "0.625rem", opacity: 0.55 }}>you</span>
                            )}
                          </ChatHeaderMemberItem>
                        ))
                      )}
                      {isDM && peer && (
                        <>
                          <HeaderMenuDivider $accent={accent} />
                          <HeaderMenuActionRow>
                            <Tooltip accent={accent} label="Contact info">
                              <HeaderMenuActionBtn
                                $accent={accent}
                                onClick={() => { closeHeaderMenu(); setContactInfoFor(peer.username); }}
                                aria-label="Contact info"
                              >
                                <WaInfo />
                              </HeaderMenuActionBtn>
                            </Tooltip>
                            <Tooltip accent={accent} label="Chat settings">
                              <HeaderMenuActionBtn
                                $accent={accent}
                                onClick={() => { closeHeaderMenu(); setShowSettingsModal(true); }}
                                aria-label="Chat settings"
                              >
                                <GearIcon size={14} />
                              </HeaderMenuActionBtn>
                            </Tooltip>
                            <Tooltip accent={accent} label="Leave a memo">
                              <HeaderMenuActionBtn
                                $accent={accent}
                                onClick={() => { closeHeaderMenu(); setMemoDraft(""); setMemoComposerFor(peer); }}
                                aria-label="Leave a memo"
                              >
                                <MemoIcon />
                              </HeaderMenuActionBtn>
                            </Tooltip>
                          </HeaderMenuActionRow>
                        </>
                      )}
                      {isGroup && activeGroup && (
                        <>
                          <HeaderMenuDivider $accent={accent} />
                          <HeaderMenuFooterBtn
                            $accent={accent}
                            onClick={() => { closeHeaderMenu(); setGroupAdminId(activeGroup.id); }}
                          >
                            <GearIcon size={14} />
                            <span>Group settings &amp; members</span>
                          </HeaderMenuFooterBtn>
                        </>
                      )}
                    </ChatHeaderMemberDropdown>
                  )}
                </div>
              );
            })()}

            {/* ── Inline call strip (DM/group calls sit above messages) ── */}
            {activeCall && (
              <CallSurface
                room={`${activeCall.channel.type}:${activeCall.channel.id}`}
                mode={activeCall.mode}
                layout="strip"
                video={callInitialVideo}
                onLeave={() => void leaveCall()}
              />
            )}

            {/* ── Chat messages ────────────────────────────────── */}
            {isTGV && (
              <ScrollableMessages>
                {messages.length === 0 ? (
                  <EmptyChat>
                    <EmptyIcon>💬</EmptyIcon>
                    <EmptyText>No messages yet. Say hi!</EmptyText>
                  </EmptyChat>
                ) : (() => {
                  let lastKey = "";
                  return messages.map((msg) => {
                    const profile = profiles.find((p) => p.username === msg.from);
                    const k = dayKey(msg.createdAt, settings.timezone);
                    const showDivider = k !== lastKey;
                    lastKey = k;
                    return (
                      <Fragment key={msg.id}>
                        {showDivider && (
                          <DayDivider>
                            <DayDividerLabel>{fmtDayDivider(msg.createdAt, settings.timezone)}</DayDividerLabel>
                          </DayDivider>
                        )}
                        <MessageBubble
                          id={msg.id} from={msg.from} content={msg.content}
                          fileUrl={msg.fileUrl} fileName={msg.fileName} fileSize={msg.fileSize} fileMime={msg.fileMime}
                          createdAt={msg.createdAt} editedAt={msg.editedAt}
                          replyTo={msg.replyTo}
                          reactions={msg.reactions}
                          currentUser={currentUser}
                          profile={profile} isMe={msg.from === currentUser}
                          settings={settings} canDelete={msg.from === currentUser || isAdmin}
                          onDelete={() => deleteMessage(msg.id)}
                          onEdit={(content) => editMessage(msg.id, content)}
                          onReply={() => {
                            const who = profile?.displayName ?? msg.from;
                            setReplyTarget({
                              id: msg.id,
                              from: who,
                              excerpt: makeExcerpt(msg.content, msg.fileName),
                            });
                          }}
                          onJumpToReply={(targetId) => scrollToMessage(targetId)}
                          onReact={(mid, emoji) => reactTgv(mid, emoji)}
                        />
                      </Fragment>
                    );
                  });
                })()}
                <div ref={bottomRef} />
              </ScrollableMessages>
            )}

            {/* ── DM thread ────────────────────────────────────── */}
            {selection.type === "dm" && peer && (
              <ScrollableMessages>
                {dmMessages.length === 0 ? (
                  <EmptyChat>
                    <UserAvatar profile={peer} size={40} />
                    <EmptyText style={{ marginTop: "0.25rem" }}>Start a conversation with {peer.displayName}</EmptyText>
                  </EmptyChat>
                ) : (() => {
                  let lastKey = "";
                  return dmMessages.map((msg) => {
                    const profile = profiles.find((p) => p.username === msg.from);
                    const k = dayKey(msg.createdAt, settings.timezone);
                    const showDivider = k !== lastKey;
                    lastKey = k;
                    return (
                      <Fragment key={msg.id}>
                        {showDivider && (
                          <DayDivider>
                            <DayDividerLabel>{fmtDayDivider(msg.createdAt, settings.timezone)}</DayDividerLabel>
                          </DayDivider>
                        )}
                        <MessageBubble
                          id={msg.id} from={msg.from} content={msg.content}
                          createdAt={msg.createdAt} editedAt={msg.editedAt}
                          readBy={msg.readBy} peerUsername={selection.peer.username}
                          replyTo={msg.replyTo}
                          reactions={msg.reactions}
                          currentUser={currentUser}
                          profile={profile} isMe={msg.from === currentUser}
                          settings={settings} canDelete={msg.from === currentUser}
                          onDelete={() => deleteDm(msg.id)}
                          onEdit={(content) => editDm(msg.id, content)}
                          onReply={() => {
                            const who = profile?.displayName ?? msg.from;
                            setReplyTarget({
                              id: msg.id,
                              from: who,
                              excerpt: makeExcerpt(msg.content),
                            });
                          }}
                          onJumpToReply={(targetId) => scrollToMessage(targetId)}
                          onReact={(mid, emoji) => reactDm(mid, emoji, selection.peer.username)}
                        />
                      </Fragment>
                    );
                  });
                })()}
                <div ref={dmBottomRef} />
              </ScrollableMessages>
            )}

            {/* ── Group thread ────────────────────────────────── */}
            {selection.type === "group" && (() => {
              const activeGroup = groups.find((g) => g.id === selection.groupId);
              if (!activeGroup) {
                return (
                  <MsgScroll>
                    <EmptyChat>
                      <EmptyIcon>👥</EmptyIcon>
                      <EmptyText>Group not found.</EmptyText>
                    </EmptyChat>
                  </MsgScroll>
                );
              }
              if (!activeGroup.isMember) {
                return (
                  <MsgScroll>
                    <EmptyChat>
                      <EmptyIcon>👥</EmptyIcon>
                      <EmptyText>
                        <strong>{activeGroup.name}</strong> · {activeGroup.visibility ?? "open"}
                      </EmptyText>
                      <EmptyText style={{ color: "var(--t-textMuted)" }}>
                        {activeGroup.visibility === "open"
                          ? "You're not a member yet."
                          : "Members-only. Ask an admin for an invite."}
                      </EmptyText>
                      {activeGroup.visibility === "open" && (
                        <button
                          onClick={() => joinGroup(activeGroup.id)}
                          style={{
                            marginTop: "0.5rem",
                            padding: "0.4rem 0.85rem",
                            fontSize: "0.75rem",
                            borderRadius: "8px",
                            background: `rgba(${rgb.green}, 0.18)`,
                            border: `1px solid rgba(${rgb.green}, 0.55)`,
                            color: colors.green,
                            cursor: "pointer",
                          }}
                        >
                          Join group
                        </button>
                      )}
                    </EmptyChat>
                  </MsgScroll>
                );
              }
              return (
                <ScrollableMessages>
                  {groupMessages.length === 0 ? (
                    <EmptyChat>
                      <EmptyIcon>👥</EmptyIcon>
                      <EmptyText>Start the conversation in {activeGroup.name}.</EmptyText>
                    </EmptyChat>
                  ) : (() => {
                    let lastKey = "";
                    return groupMessages.map((msg) => {
                      const profile = profiles.find((p) => p.username === msg.from);
                      const k = dayKey(msg.createdAt, settings.timezone);
                      const showDivider = k !== lastKey;
                      lastKey = k;
                      const canDelete = msg.from === currentUser || (activeGroup.admins ?? []).includes(currentUser);
                      return (
                        <Fragment key={msg.id}>
                          {showDivider && (
                            <DayDivider>
                              <DayDividerLabel>{fmtDayDivider(msg.createdAt, settings.timezone)}</DayDividerLabel>
                            </DayDivider>
                          )}
                          <MessageBubble
                            id={msg.id} from={msg.from} content={msg.content}
                            createdAt={msg.createdAt} editedAt={msg.editedAt}
                            replyTo={msg.replyTo}
                            reactions={msg.reactions}
                            currentUser={currentUser}
                            profile={profile} isMe={msg.from === currentUser}
                            settings={settings} canDelete={canDelete}
                            onDelete={() => deleteGroupMessage(msg.id)}
                            onEdit={(content) => editGroupMessage(msg.id, content)}
                            onReply={() => {
                              const who = profile?.displayName ?? msg.from;
                              setReplyTarget({
                                id: msg.id,
                                from: who,
                                excerpt: makeExcerpt(msg.content),
                              });
                            }}
                            onJumpToReply={(targetId) => scrollToMessage(targetId)}
                            onReact={(mid, emoji) => reactGroup(mid, emoji, activeGroup.id)}
                          />
                        </Fragment>
                      );
                    });
                  })()}
                  <div ref={groupBottomRef} />
                </ScrollableMessages>
              );
            })()}

            {/* ── Input (TGV + DM + group member) ─────────────── */}
            {(isTGV || selection.type === "dm" || (selection.type === "group" && groups.find((g) => g.id === selection.groupId)?.isMember)) && (
              <InputArea>
                {pendingConversions.length > 0 && (
                  <ConversionStack>
                    {pendingConversions.map((pc) => (
                      <ConversionStrip key={pc.jobId} $accent={colors.green}>
                        {pc.thumbUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <ConversionThumb src={pc.thumbUrl} alt="preview" />
                        ) : (
                          <ConversionThumbPlaceholder>🎬</ConversionThumbPlaceholder>
                        )}
                        <ConversionMeta>
                          <ConversionName>{pc.fileName}</ConversionName>
                          {pc.error ? (
                            <ConversionStatus $error>Conversion failed · {pc.error}</ConversionStatus>
                          ) : pc.resultFile ? (
                            <ConversionStatus $accent={colors.green}>Ready · {fmtBytes(pc.resultFile.size)}</ConversionStatus>
                          ) : (
                            <ConversionProgressWrap>
                              <ConversionProgressBar $pct={pc.percent} />
                              <ConversionProgressPct>{pc.percent}%</ConversionProgressPct>
                            </ConversionProgressWrap>
                          )}
                        </ConversionMeta>
                        {pc.resultFile && !pc.error && selection.type !== "group" && (
                          <Tooltip accent={colors.green} label="Send converted media">
                            <ConversionSendBtn onClick={() => sendPendingConversion(pc.jobId)} aria-label="Send converted media">
                              <SendIcon size={14} />
                            </ConversionSendBtn>
                          </Tooltip>
                        )}
                        {pc.resultFile && selection.type === "group" && (
                          <Tooltip accent={colors.green} label="Attach to composer">
                            <ConversionSendBtn onClick={() => sendPendingConversion(pc.jobId)} aria-label="Attach to composer">
                              <AttachIcon size={14} />
                            </ConversionSendBtn>
                          </Tooltip>
                        )}
                        <Tooltip accent={colors.green} label={pc.done ? "Dismiss" : "Cancel conversion"}>
                          <ConversionCancelWrap>
                            <NeonX
                              accent="green"
                              size="sm"
                              onClick={() => cancelPendingConversion(pc.jobId)}
                            />
                          </ConversionCancelWrap>
                        </Tooltip>
                      </ConversionStrip>
                    ))}
                  </ConversionStack>
                )}
                {replyTarget && (
                  <ReplyChipRow $accent={peer?.accentColor ?? VIOLET}>
                    <ReplyIcon size={14} />
                    <ReplyChipCol>
                      <ReplyChipFrom $accent={peer?.accentColor ?? VIOLET}>
                        Replying to {replyTarget.from}
                      </ReplyChipFrom>
                      <ReplyChipExcerpt>{replyTarget.excerpt}</ReplyChipExcerpt>
                    </ReplyChipCol>
                    <Tooltip label="Cancel reply">
                    <ReplyChipClose
                      onClick={() => setReplyTarget(null)}
                      aria-label="Cancel reply"
                    >
                      <CancelIcon size={14} />
                    </ReplyChipClose>
                    </Tooltip>
                  </ReplyChipRow>
                )}
                {isTGV && uploadFile && (
                  (thumbUrl && (uploadFile.type.startsWith("image/") || uploadFile.type.startsWith("video/"))) ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <ThumbPreview>
                        <Tooltip label="Click to preview">
                        <ThumbImg
                          src={thumbUrl}
                          alt="preview"
                          onClick={() => setPreviewOpen(true)}
                        />
                        </Tooltip>
                        {uploadFile.type.startsWith("video/") && (
                          <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                            <span style={{ fontSize: "1rem", opacity: 0.8 }}>▶</span>
                          </span>
                        )}
                        <Tooltip label="Remove attachment"><ThumbRemove onClick={() => setUploadFile(null)} aria-label="Remove attachment">✕</ThumbRemove></Tooltip>
                      </ThumbPreview>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <FilePreviewName style={{ display: "block" }}>{uploadFile.name}</FilePreviewName>
                        <FilePreviewSize>{fmtBytes(uploadFile.size)}</FilePreviewSize>
                      </div>
                    </div>
                  ) : (
                    <FilePreview>
                      <FilePreviewName>📎 {uploadFile.name}</FilePreviewName>
                      <FilePreviewSize>{fmtBytes(uploadFile.size)}</FilePreviewSize>
                      <Tooltip label="Remove attachment"><FilePreviewClose onClick={() => setUploadFile(null)} aria-label="Remove attachment">✕</FilePreviewClose></Tooltip>
                    </FilePreview>
                  )
                )}

                {(() => {
                  const composer = selection.type === "dm"
                    ? dmInput
                    : selection.type === "group"
                      ? groupInput
                      : input;
                  const gifs = extractGifUrls(composer);
                  if (!gifs.length) return null;
                  const removeGif = (url: string) => {
                    const stripped = composer.replace(url, "").replace(/\s+/g, " ").trim();
                    if (selection.type === "dm") setDmInput(stripped);
                    else if (selection.type === "group") setGroupInput(stripped);
                    else setInput(stripped);
                  };
                  return (
                    <GifPreviewStrip>
                      {gifs.map((url) => (
                        <GifPreviewItem key={url}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt="gif preview" />
                          <Tooltip label="Remove GIF"><GifPreviewRemove onClick={() => removeGif(url)} aria-label="Remove GIF">✕</GifPreviewRemove></Tooltip>
                        </GifPreviewItem>
                      ))}
                    </GifPreviewStrip>
                  );
                })()}

                {typers.length > 0 && (
                  <TypingRow>
                    <TypingBubble>
                      {[0, 1, 2].map((i) => (
                        <TypingDot key={i} $delay={i * 0.2} />
                      ))}
                    </TypingBubble>
                    <TypingText>
                      {typers.length === 1
                        ? `${typers[0]} is typing…`
                        : typers.length === 2
                        ? `${typers[0]} and ${typers[1]} are typing…`
                        : "Several people are typing…"}
                    </TypingText>
                  </TypingRow>
                )}

                {(() => {
                  // ── Composer wiring (now using shared ChatBar from @tgv/module-connect) ─
                  // Selection-aware value/setters/send so DM, group, and TGV Chatroom each
                  // get their own input state but share the same canonical bar.
                  const composerValue =
                    selection.type === "dm" ? dmInput
                      : selection.type === "group" ? groupInput
                      : input;
                  const setComposerValue = (v: string) => {
                    if (selection.type === "dm") setDmInput(v);
                    else if (selection.type === "group") setGroupInput(v);
                    else setInput(v);
                    if (v.trim()) signalTyping();
                  };
                  const send =
                    selection.type === "dm" ? sendDm
                      : selection.type === "group" ? sendGroupMessage
                      : sendMessage;
                  const isSending =
                    selection.type === "dm" ? dmSending
                      : selection.type === "group" ? groupSending
                      : (sending || uploading);
                  // NOTE: do NOT feed an "empty input" condition into ChatBar's
                  // `disabled` — that prop disables the TEXTAREA itself, so an
                  // empty input would lock typing (deadlock: can't type → stays
                  // empty → stays disabled). Empty-send is already prevented by
                  // ChatBar's send button (`!value.trim()`) + the `sending` prop
                  // + each send handler's own `!trim()` guard. The composer only
                  // mounts when posting is allowed, so it's never "disabled".
                  const accent =
                    selection.type === "dm" ? (peer?.accentColor ?? VIOLET)
                      : colors.green;
                  const placeholder =
                    selection.type === "dm" && peer ? `Message ${peer.displayName}…`
                      : selection.type === "group" ? "Message group…"
                      : "Enter to send · Shift+Enter for newline";

                  // Picker action handlers (shared between wide PickerBtn + narrow more-menu).
                  const onEmoji = (e: string) => {
                    if (selection.type === "dm") setDmInput((prev) => prev + e);
                    else if (selection.type === "group") setGroupInput((prev) => prev + e);
                    else setInput((prev) => prev + e);
                  };
                  const onMedia = (url: string) => {
                    if (selection.type === "dm") setDmInput((prev) => (prev ? `${prev} ${url}` : url));
                    else if (selection.type === "group") setGroupInput((prev) => (prev ? `${prev} ${url}` : url));
                    else setInput((prev) => (prev ? `${prev} ${url}` : url));
                  };

                  // Attach menu (TGV-only). Drives both wide popup AND narrow more-menu.
                  const attachItems = isTGV ? [
                    { key: "file", icon: <FileIcon size={16} />, label: "File", onClick: () => fileRef.current?.click() },
                    { key: "photos", icon: <PhotosIcon size={16} />, label: "Photos & videos", onClick: () => photoRef.current?.click() },
                    { key: "contact", icon: <ContactIcon size={16} />, label: "Contact", soon: true, disabled: true },
                    { key: "poll", icon: <PollIcon size={16} />, label: "Poll", soon: true, disabled: true },
                    { key: "event", icon: <EventIcon size={16} />, label: "Event", soon: true, disabled: true },
                    { key: "convertImage", icon: <ConvertImageIcon size={16} />, label: "Convert image", onClick: () => setConverterType("image") },
                    { key: "convertVideo", icon: <ConvertVideoIcon size={16} />, label: "Convert video", onClick: () => setConverterType("video") },
                  ] : undefined;

                  // Narrow-mode extras (picker + talk + voice). When the bar collapses
                  // below the threshold, ChatBar surfaces these in a single "More ⋯" menu.
                  const narrowExtraItems = [
                    { key: "picker", icon: <SmileIcon size={16} />, label: "Emoji · GIFs · Stickers", onClick: () => setPickerOpen(true) },
                    { key: "talk", icon: <MicIcon size={16} />, label: "Talk to text", onClick: () => talkTriggerRef.current?.querySelector("button")?.click() },
                    ...(isTGV ? [{ key: "voice", icon: <WaveformIcon size={16} />, label: "Voice memo", onClick: () => voiceTriggerRef.current?.querySelector("button")?.click() }] : []),
                  ];

                  return (
                    <ChatBar
                      value={composerValue}
                      onChange={setComposerValue}
                      onSend={send}
                      sending={isSending}
                      disabled={false}
                      placeholder={placeholder}
                      accent={accent}
                      fontSize={settings.fontSize === "xs" ? 11 : settings.fontSize === "sm" ? 13 : 15}
                      features={{ attach: isTGV, picker: true, voice: isTGV, talk: true }}
                      voiceActive={voiceActive}
                      attachItems={attachItems}
                      narrowExtraItems={narrowExtraItems}
                      attachIcon={<AttachIcon size={14} />}
                      sendIcon={<SendIcon size={14} />}
                      inputRowRef={inputRowRef}
                      pickerSlot={
                        <PickerAnchor onClick={(e) => e.stopPropagation()} style={composerNarrow ? { display: "none" } : undefined}>
                          <Tooltip accent={colors.green} label="Emoji · GIFs · Stickers">
                            <PickerBtn onClick={() => setPickerOpen((p) => !p)}>
                              <SmileIcon size={16} />
                            </PickerBtn>
                          </Tooltip>
                          {pickerOpen && !composerNarrow && (
                            <ChatPicker
                              onClose={() => setPickerOpen(false)}
                              onEmoji={onEmoji}
                              onGif={onMedia}
                              onSticker={onMedia}
                            />
                          )}
                        </PickerAnchor>
                      }
                      talkSlot={
                        <div
                          ref={talkTriggerRef}
                          style={{ display: composerNarrow && !talkActive ? "none" : "contents" }}
                        >
                          <TalkToText
                            accent={colors.green}
                            model={settings.whisperModel ?? "base.en"}
                            onTranscript={(text) => {
                              if (selection.type === "dm") setDmInput((prev) => (prev ? `${prev} ${text}` : text));
                              else if (selection.type === "group") setGroupInput((prev) => (prev ? `${prev} ${text}` : text));
                              else setInput((prev) => (prev ? `${prev} ${text}` : text));
                            }}
                            onError={(msg) => void showNotice({ title: "Transcribe failed", message: msg })}
                            onActiveChange={setTalkActive}
                            disabled={sending || uploading || dmSending || groupSending}
                          />
                        </div>
                      }
                      voiceSlot={
                        isTGV ? (
                          <div
                            ref={voiceTriggerRef}
                            style={{ display: composerNarrow && !voiceActive ? "none" : "contents" }}
                          >
                            <VoiceRecorder accent={colors.green} onSend={sendVoice} onActiveChange={setVoiceActive} disabled={sending || uploading} />
                          </div>
                        ) : null
                      }
                      hiddenInputs={
                        <>
                          <input ref={fileRef} type="file" style={{ display: "none" }} onChange={handleFileChange} />
                          <input ref={photoRef} type="file" accept="image/*,video/*" style={{ display: "none" }} onChange={handleFileChange} />
                        </>
                      }
                    />
                  );
                })()}
                {/* Narrow-mode picker — rendered as a sibling so it can take the full width. */}
                {composerNarrow && pickerOpen && !voiceActive && (
                  <ChatPicker
                    onClose={() => setPickerOpen(false)}
                    onEmoji={(e) => {
                      if (selection.type === "dm") setDmInput((prev) => prev + e);
                      else if (selection.type === "group") setGroupInput((prev) => prev + e);
                      else setInput((prev) => prev + e);
                    }}
                    onGif={(url) => {
                      if (selection.type === "dm") setDmInput((prev) => (prev ? `${prev} ${url}` : url));
                      else if (selection.type === "group") setGroupInput((prev) => (prev ? `${prev} ${url}` : url));
                      else setInput((prev) => (prev ? `${prev} ${url}` : url));
                    }}
                    onSticker={(url) => {
                      if (selection.type === "dm") setDmInput((prev) => (prev ? `${prev} ${url}` : url));
                      else if (selection.type === "group") setGroupInput((prev) => (prev ? `${prev} ${url}` : url));
                      else setInput((prev) => (prev ? `${prev} ${url}` : url));
                    }}
                  />
                )}
              </InputArea>
            )}
          </ConvPane>
          )}
        </Body>

        {!popout && <Resize $anchor={anchor} onMouseDown={onResizeStart} />}
      </Panel>

      {showSettingsModal && (
        <ChatSettingsModal
          settings={settings}
          onSettingsChange={saveSettings}
          profiles={profiles}
          currentUser={currentUser}
          storagePercent={storagePercent}
          onClearChat={clearChat}
          onClose={() => setShowSettingsModal(false)}
          onProfileRefresh={loadProfiles}
        />
      )}

      {converterType && (
        <MediaConverterModal
          defaultTab={converterType}
          onClose={() => setConverterType(null)}
          onFileConverted={(file) => { setUploadFile(file); setConverterType(null); }}
          onMinimizeConversion={handleMinimizeConversion}
        />
      )}

      {previewOpen && uploadFile && (
        <FileLightbox file={uploadFile} onClose={() => setPreviewOpen(false)} />
      )}

      {showCreateGroup && (
        <CreateGroupModal
          profiles={profiles}
          currentUser={currentUser}
          onClose={() => setShowCreateGroup(false)}
          onCreated={(id) => {
            loadGroups();
            setSelection({ type: "group", groupId: id });
            setSidebarTab("groups");
          }}
        />
      )}

      {showClearConfirm && (() => {
        const activeGroupForClear = selection.type === "group"
          ? groups.find((gg) => gg.id === selection.groupId)
          : null;
        const viewerIsGroupAdmin =
          !!activeGroupForClear && (activeGroupForClear.admins ?? []).includes(currentUser);
        const canWipeForEveryone =
          (selection.type === "tgv" && isExec) ||
          (selection.type === "dm" && isExec) ||
          (selection.type === "group" && (isExec || viewerIsGroupAdmin));
        return (
          <ClearConfirmOverlay onMouseDown={() => setShowClearConfirm(false)}>
            <ClearConfirmCard onMouseDown={(e) => e.stopPropagation()}>
              <ClearConfirmTitle>Clear chat</ClearConfirmTitle>
              <ClearConfirmBody>
                {selection.type === "dm"
                  ? (canWipeForEveryone
                      ? `Clear this DM with ${selection.peer.displayName}: hide from your own view, or wipe the thread for both sides.`
                      : `Hide this DM with ${selection.peer.displayName} for you only. Other users keep their view.`)
                  : selection.type === "group"
                    ? (canWipeForEveryone
                        ? "Clear this group: hide from your own view, or wipe the group's messages for every member."
                        : "Hide this group's messages for you only. Other members keep their view.")
                    : canWipeForEveryone
                      ? "Choose scope: clear only your view, or wipe the global chat for everyone."
                      : "Hide the TGV chat for you only. Other users keep their view."}
              </ClearConfirmBody>
              <ClearConfirmActions>
                <GhostBtn onClick={() => setShowClearConfirm(false)}>Cancel</GhostBtn>
                <PrimaryBtn onClick={doClearMine}>Clear for me</PrimaryBtn>
                {canWipeForEveryone && (
                  <DangerBtn onClick={doClearGlobal}>Wipe for everyone</DangerBtn>
                )}
              </ClearConfirmActions>
            </ClearConfirmCard>
          </ClearConfirmOverlay>
        );
      })()}

      {groupAdminId && (() => {
        const g = groups.find((gg) => gg.id === groupAdminId);
        if (!g) return null;
        return (
          <GroupAdminModal
            group={{
              id: g.id,
              name: g.name,
              createdBy: g.createdBy ?? "",
              memberIds: g.memberIds,
              admins: g.admins ?? [],
              visibility: g.visibility,
              banned: g.banned,
              invisible: g.invisible,
            }}
            profiles={profiles}
            currentUser={currentUser}
            onClose={() => setGroupAdminId(null)}
            onChanged={() => loadGroups()}
            onDeleted={() => {
              loadGroups();
              setSelection({ type: "tgv" });
            }}
          />
        );
      })()}

      {contactInfoFor && (() => {
        const p = profiles.find((pp) => pp.username === contactInfoFor);
        if (!p) return null;
        return (
          <ContactInfoOverlay onMouseDown={() => setContactInfoFor(null)}>
            <ContactInfoCard $accent={p.accentColor} onMouseDown={(e) => e.stopPropagation()}>
              <NeonX
                accent="green"
                size="sm"
                onClick={() => setContactInfoFor(null)}
                title="Close"
                style={{ position: "absolute", top: "0.4rem", right: "0.4rem", zIndex: 2 }}
              />
              <ContactInfoHeader $accent={p.accentColor}>
                <UserAvatar profile={p} size={72} />
                <ContactInfoName>{p.displayName}</ContactInfoName>
                {p.title && <ContactInfoTitle>{p.title}</ContactInfoTitle>}
              </ContactInfoHeader>
              <ContactInfoBody>
                {p.bio && (
                  <ContactInfoField>
                    <ContactInfoLabel>About</ContactInfoLabel>
                    <ContactInfoValue>{p.bio}</ContactInfoValue>
                  </ContactInfoField>
                )}
                {p.email && (
                  <ContactInfoField>
                    <ContactInfoLabel>Email</ContactInfoLabel>
                    <ContactInfoValue><a href={`mailto:${p.email}`} style={{ color: "inherit" }}>{p.email}</a></ContactInfoValue>
                  </ContactInfoField>
                )}
                <ContactInfoField>
                  <ContactInfoLabel>Username</ContactInfoLabel>
                  <ContactInfoValue>@{p.username}</ContactInfoValue>
                </ContactInfoField>
              </ContactInfoBody>
            </ContactInfoCard>
          </ContactInfoOverlay>
        );
      })()}

      {memoComposerFor && (() => {
        const accent = memoComposerFor.accentColor ?? VIOLET;
        const send = async () => {
          const body = memoDraft.trim();
          if (!body || memoSending) return;
          setMemoSending(true);
          try {
            await fetch("/api/users/memo", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ to: memoComposerFor.username, content: body }),
            });
            setMemoComposerFor(null);
            setMemoDraft("");
          } catch (e) {
            void showNotice({ title: "Couldn't send", message: e instanceof Error ? e.message : "Failed to send memo" });
          } finally {
            setMemoSending(false);
          }
        };
        return (
          <MemoComposerOverlay onMouseDown={() => !memoSending && setMemoComposerFor(null)}>
            <MemoComposerCard $accent={accent} onMouseDown={(e) => e.stopPropagation()}>
              <MemoComposerHeader $accent={accent}>
                <MemoIcon size={14} />
                <span>Leave a memo for {memoComposerFor.displayName}</span>
                <div style={{ marginLeft: "auto" }}>
                  <NeonX
                    accent="green"
                    size="sm"
                    onClick={() => !memoSending && setMemoComposerFor(null)}
                    title="Close"
                  />
                </div>
              </MemoComposerHeader>
              <MemoComposerBody>
                <MemoComposerTextarea
                  $accent={accent}
                  placeholder={`Write a memo to ${memoComposerFor.displayName}…`}
                  value={memoDraft}
                  onChange={(e) => setMemoDraft(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); send(); }
                  }}
                />
                <MemoComposerFooter>
                  <MemoComposerCancelBtn $accent={accent} onClick={() => setMemoComposerFor(null)} disabled={memoSending}>
                    Cancel
                  </MemoComposerCancelBtn>
                  <MemoComposerSendBtn $accent={accent} onClick={send} disabled={!memoDraft.trim() || memoSending}>
                    {memoSending ? "Sending…" : "Send memo"}
                  </MemoComposerSendBtn>
                </MemoComposerFooter>
              </MemoComposerBody>
            </MemoComposerCard>
          </MemoComposerOverlay>
        );
      })()}
    </>
  );
}
