"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState, useEffect, useRef, useCallback, ChangeEvent, ReactNode } from "react";
import { colors } from "@/app/theme";
import { CloseBtn, PillButton } from "@/app/styled";
import NeonX from "./NeonX";
import { useTheme } from "./ThemeProvider";
import { TrashIcon } from "./icons";
import { UserAvatar } from "./UserAvatar";
import { signOut } from "next-auth/react";
import { useModalLifecycle, getAutoHide, setAutoHide } from "@/app/lib/drawerKnobs";
import { clearAllDrawerState } from "@/app/lib/drawerPersist";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { Backdrop, Modal, Header, TabGroup, TabBtn, CountBadge, Body, Section, ToggleRow, ToggleLabel, Toggle, ToggleThumb, RadioBtn, RadioCircle, RadioDot, OptionGrid, OptionBtn, TileRow, Tile, TileHeader, TileLabel, TileBody, TzSelect, EclSwitchTrack, EclSwitchThumb, EclLabel, AvatarWrap, AvatarOverlay, ProfileInput, ProfileTextarea, SaveBtn, StorageBar, StorageFill, ClearBtn, SignOutRow, SignOutBtn, SearchWrap, SearchIcon, SearchInput, SearchClear, MemberCard, MemberName, MemberYou, MemberEmail, RoleBadge, RoleSelect, TermAccessRow, TermAccessLabel, TermAccessHint, PagerRow, PagerBtn, PagerInfo, ErrorText, HintText, SavingText, AddmWrap, MasterEclRow, MasterEclLabel, AddmHeader, AddmLabel, AddmCount, CollapseAllTrack, CollapseAllThumb, AddmBody, PaletteGrid, PaletteCol, PaletteColLabel, SwatchRow, Swatch, PreviewGrid, PreviewCard, PreviewName, PreviewBubble, PreviewSaved } from "./ChatSettingsModal.styles";

const DEV_DRAWER_KEY = "dev-drawer-on";
const DEV_SWITCHER_ENABLED =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_DEV_SWITCHER === "true";

function readDevDrawerOn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DEV_DRAWER_KEY) !== "false";
}

function writeDevDrawerOn(on: boolean): void {
  window.localStorage.setItem(DEV_DRAWER_KEY, on ? "true" : "false");
  window.dispatchEvent(new Event("dev-drawer-change"));
}

/* ── Types ─────────────────────────────────────────────────────── */

export type UserRole = "admin" | "employee";

export type MemberProfile = {
  username: string;
  displayName: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  accentColor: string;
  darkAccent?: string;
  lightAccent?: string;
  title: string;
  bio?: string;
  /** Per-user terminal grant (admins implicitly allowed). Admin-toggled. */
  terminalAccess?: boolean;
};

export type ChatSettings = {
  showTimestamps: boolean;
  timestampFormat: "relative" | "time" | "datetime";
  timezone: string;
  fontSize: "xs" | "sm" | "base";
  myFont: string;
  whisperModel?: "tiny.en" | "base.en" | "small.en" | "medium.en" | "large-v3-turbo";
  // Notifications
  soundOnMessage?: boolean;
  desktopNotifications?: boolean;
  mentionsOnly?: boolean;
  // Privacy
  sendReadReceipts?: boolean;
  showOnlineStatus?: boolean;
  sendTypingIndicators?: boolean;
};

export const WHISPER_MODELS: { label: string; value: NonNullable<ChatSettings["whisperModel"]>; note?: string }[] = [
  { label: "Tiny.en",       value: "tiny.en",          note: "fastest" },
  { label: "Base.en",       value: "base.en",          note: "balanced" },
  { label: "Small.en",      value: "small.en",         note: "more accurate" },
  { label: "Medium.en",     value: "medium.en" },
  { label: "Large v3 turbo", value: "large-v3-turbo",  note: "highest quality" },
];

const TS_FORMATS: { label: string; value: ChatSettings["timestampFormat"] }[] = [
  { label: "Relative (just now)", value: "relative" },
  { label: "Time (3:42 PM)", value: "time" },
  { label: "Full (Apr 15, 3:42)", value: "datetime" },
];

// Common IANA zones + "auto" (resolves to the browser's local zone).
export const TIMEZONES: { label: string; value: string }[] = [
  { label: "Auto (device)", value: "auto" },
  { label: "UTC", value: "UTC" },
  { label: "Eastern · New York", value: "America/New_York" },
  { label: "Central · Chicago", value: "America/Chicago" },
  { label: "Mountain · Denver", value: "America/Denver" },
  { label: "Pacific · Los Angeles", value: "America/Los_Angeles" },
  { label: "Alaska · Anchorage", value: "America/Anchorage" },
  { label: "Hawaii · Honolulu", value: "Pacific/Honolulu" },
  { label: "São Paulo", value: "America/Sao_Paulo" },
  { label: "London", value: "Europe/London" },
  { label: "Paris / Berlin", value: "Europe/Paris" },
  { label: "Athens", value: "Europe/Athens" },
  { label: "Cairo", value: "Africa/Cairo" },
  { label: "Dubai", value: "Asia/Dubai" },
  { label: "Mumbai", value: "Asia/Kolkata" },
  { label: "Bangkok", value: "Asia/Bangkok" },
  { label: "Singapore", value: "Asia/Singapore" },
  { label: "Shanghai / Beijing", value: "Asia/Shanghai" },
  { label: "Tokyo", value: "Asia/Tokyo" },
  { label: "Sydney", value: "Australia/Sydney" },
];

export function resolveTimezone(tz: string): string | undefined {
  if (!tz || tz === "auto") return undefined; // let Intl fall back to system
  return tz;
}
const FONT_SIZES: { label: string; value: ChatSettings["fontSize"] }[] = [
  { label: "Small", value: "xs" },
  { label: "Normal", value: "sm" },
  { label: "Large", value: "base" },
];
const FONTS = [
  { label: "Sans", value: "sans", css: "sans-serif" },
  { label: "Mono", value: "mono", css: "monospace" },
  { label: "Serif", value: "serif", css: "serif" },
];

const MEMBERS_PER_PAGE = 5;

const NEON_DARK = [
  colors.pink,      // hot magenta
  colors.cyan,      // electric cyan
  colors.gold,      // neon gold
  colors.orange,    // neon orange
  colors.violet,    // neon violet
  colors.green,     // neon green
  colors.red,       // neon red
  "#ff00aa",        // fuchsia
  "#00ffcc",        // mint / aqua
  "#d4ff00",        // chartreuse / lime
  "#00d4ff",        // sky cyan
  "#ff6b6b",        // coral
  "#a855f7",        // amethyst
  "#38bdf8",        // neon sky blue
];
const NEON_LIGHT = [
  "#d6336c",        // hot pink
  "#1971c2",        // blue
  "#c08400",        // gold
  "#c04820",        // orange
  "#7048e8",        // violet
  "#2b8a3e",        // green
  "#c92a2a",        // red
  "#b0006e",        // fuchsia
  "#007a6b",        // teal
  "#a09000",        // chartreuse
  "#0077aa",        // sky
  "#b43030",        // coral
  "#7e22ce",        // amethyst
  "#0284c7",        // sky blue
];

function Ecl({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={on ? "Collapse" : "Expand"}
      aria-expanded={on}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.25rem",
        background: "transparent",
        border: "none",
        padding: 0,
        cursor: "pointer",
      }}
    >
      <EclLabel>{on ? "Collapse" : "Expand"}</EclLabel>
      <EclSwitchTrack $on={on}>
        <EclSwitchThumb $on={on} />
      </EclSwitchTrack>
    </button>
  );
}

/* ── Avatar component ── lives in ./UserAvatar so the nav can show faces
   without pulling this whole modal into every page (stack-efficiency P2). */
export { UserAvatar };

function AddmSection({
  label,
  count,
  defaultOpen = true,
  saved = false,
  open: openProp,
  onOpenChange,
  children,
}: {
  label: string;
  count?: number;
  defaultOpen?: boolean;
  saved?: boolean;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  children: ReactNode;
}) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const toggle = () => {
    const next = !open;
    if (onOpenChange) onOpenChange(next);
    else setOpenState(next);
  };
  return (
    <AddmWrap>
      <AddmHeader $open={open} aria-expanded={open} onClick={toggle}>
        <AddmLabel>{label}</AddmLabel>
        <PreviewSaved data-visible={saved}>Saved</PreviewSaved>
        {typeof count === "number" && <AddmCount>{count}</AddmCount>}
        <AddmToggle open={open} />
      </AddmHeader>
      <AddmBody $open={open}>{children}</AddmBody>
    </AddmWrap>
  );
}

/* ── Settings tab ──────────────────────────────────────────────── */

function SettingsTab({
  settings,
  onChange,
  currentUser,
  myProfile,
  isAdmin,
  storagePercent,
  onClearChat,
  onProfileRefresh,
}: {
  settings: ChatSettings;
  onChange: (s: ChatSettings) => void;
  currentUser: string;
  myProfile: MemberProfile | undefined;
  isAdmin: boolean;
  storagePercent: number;
  onClearChat: () => void;
  onProfileRefresh: () => void;
}) {
  const set = (patch: Partial<ChatSettings>) => onChange({ ...settings, ...patch });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  const [editName, setEditName] = useState(myProfile?.displayName ?? "");
  const [editEmail, setEditEmail] = useState(myProfile?.email ?? "");
  const [editTitle, setEditTitle] = useState(myProfile?.title ?? "");
  const [editBio, setEditBio] = useState(myProfile?.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Per-subsetting ECL open-state
  const [formatOpen, setFormatOpen] = useState(true);
  const [tzOpen, setTzOpen] = useState(true);
  const [fontSizeOpen, setFontSizeOpen] = useState(true);
  const [fontFamilyOpen, setFontFamilyOpen] = useState(true);
  const [accentOpen, setAccentOpen] = useState(true);
  const [storageOpen, setStorageOpen] = useState(true);
  // ADDM open-state (controlled, so the master ECL can batch-toggle)
  const ADDM_KEYS = ["bio", "appearance", "chatprefs", "interface", "storage", "notifications", "privacy", "talk"] as const;
  type AddmKey = typeof ADDM_KEYS[number];
  const [addmOpen, setAddmOpen] = useState<Record<AddmKey, boolean>>({
    bio: true,
    appearance: false,
    chatprefs: false,
    interface: false,
    storage: false,
    notifications: false,
    privacy: false,
    talk: false,
  });
  const [drawerKnobsAutoHide, setDrawerKnobsAutoHide] = useState(false);
  useEffect(() => { setDrawerKnobsAutoHide(getAutoHide()); }, []);
  const [devDrawerOn, setDevDrawerOnState] = useState(false);
  useEffect(() => { setDevDrawerOnState(readDevDrawerOn()); }, []);
  const setOne = (k: AddmKey) => (next: boolean) => setAddmOpen((s) => ({ ...s, [k]: next }));
  const allOpen = ADDM_KEYS.every((k) => addmOpen[k]);
  const toggleAll = () => {
    const next = !allOpen;
    setAddmOpen(ADDM_KEYS.reduce((acc, k) => ({ ...acc, [k]: next }), {} as Record<AddmKey, boolean>));
  };

  useEffect(() => {
    if (myProfile) {
      setEditName(myProfile.displayName);
      setEditEmail(myProfile.email ?? "");
      setEditTitle(myProfile.title ?? "");
      setEditBio(myProfile.bio ?? "");
    }
  }, [myProfile]);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError("");
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("avatar", file);
      const res = await fetch("/api/users/avatar", { method: "POST", body: fd });
      if (!res.ok) {
        const d = await res.json();
        setAvatarError(d.error ?? "Upload failed");
      } else {
        onProfileRefresh();
      }
    } catch {
      setAvatarError("Upload failed");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const saveProfile = async () => {
    if (!editName.trim()) return;
    setSaveError("");
    setSaving(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: editName.trim(),
          email: editEmail.trim(),
          title: editTitle.trim(),
          bio: editBio.trim(),
        }),
      });
      if (!res.ok) setSaveError("Save failed");
      else { onProfileRefresh(); flashSaved("identity"); }
    } finally {
      setSaving(false);
    }
  };

  const accent = myProfile?.accentColor ?? colors.pink;
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const darkAccent = myProfile?.darkAccent ?? (isDark ? accent : NEON_DARK[0]);
  const lightAccent = myProfile?.lightAccent ?? (isDark ? NEON_LIGHT[0] : accent);

  const [savedKey, setSavedKey] = useState<string | null>(null);
  const savedPipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashSaved = (key: string) => {
    setSavedKey(key);
    if (savedPipTimer.current) clearTimeout(savedPipTimer.current);
    savedPipTimer.current = setTimeout(() => setSavedKey(null), 1200);
  };

  const setAndFlash = (patch: Partial<ChatSettings>, key: string) => {
    onChange({ ...settings, ...patch });
    flashSaved(key);
  };

  const saveAccent = async (mode: "dark" | "light", color: string) => {
    const body: Record<string, string> = mode === "dark" ? { darkAccent: color } : { lightAccent: color };
    if ((mode === "dark" && isDark) || (mode === "light" && !isDark)) {
      body.accentColor = color;
    }
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        onProfileRefresh();
        window.dispatchEvent(new Event("tgv-profile-change"));
        flashSaved("appearance");
      }
    } catch { /* ignore */ }
  };

  useEffect(() => () => {
    if (savedPipTimer.current) clearTimeout(savedPipTimer.current);
  }, []);

  const isProfileDirty =
    editName.trim() !== (myProfile?.displayName ?? "") ||
    editEmail.trim() !== (myProfile?.email ?? "") ||
    editTitle.trim() !== (myProfile?.title ?? "") ||
    editBio.trim() !== (myProfile?.bio ?? "");

  return (
    <Section>
      <MasterEclRow>
        <MasterEclLabel>{allOpen ? "Collapse all" : "Expand all"}</MasterEclLabel>
        <button
          type="button"
          onClick={toggleAll}
          aria-label={allOpen ? "Collapse all sections" : "Expand all sections"}
          aria-expanded={allOpen}
          style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer", display: "inline-flex", alignItems: "center" }}
        >
          <CollapseAllTrack $on={allOpen} aria-hidden="true">
            <CollapseAllThumb $on={allOpen} />
          </CollapseAllTrack>
        </button>
      </MasterEclRow>

      <AddmSection
        label="Bio"
        saved={savedKey === "identity"}
        open={addmOpen.bio}
        onOpenChange={setOne("bio")}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <AvatarWrap>
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar}
              style={{ border: "none", background: "none", cursor: "pointer", position: "relative" }}
              title="Click to change avatar"
            >
              {myProfile && <UserAvatar profile={myProfile} size={56} />}
              <AvatarOverlay>
                <span style={{ color: "#fff", fontSize: "0.75rem" }}>📷</span>
              </AvatarOverlay>
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAvatarChange}
            />
            {uploadingAvatar && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(0,0,0,0.6)",
                }}
              >
                <span style={{ fontSize: "0.5625rem", color: "#fff" }}>…</span>
              </div>
            )}
          </AvatarWrap>

          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <ProfileInput
              $accent={accent}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Display name"
              style={{ fontWeight: 700, fontSize: "0.875rem" }}
            />
            <ProfileInput
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="Email address"
              type="email"
            />
            <ProfileInput
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Title / role"
            />
            <ProfileTextarea
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder="Bio…"
              rows={2}
            />
            {avatarError && <ErrorText>{avatarError}</ErrorText>}
            {saveError && <ErrorText>{saveError}</ErrorText>}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <HintText>Click avatar to change photo</HintText>
              <SaveBtn
                $accent={accent}
                $dirty={isProfileDirty}
                onClick={saveProfile}
                disabled={saving || !isProfileDirty}
              >
                {saving ? "Saving…" : "Save"}
              </SaveBtn>
            </div>
          </div>
        </div>
      </AddmSection>

      <AddmSection
        label="Appearance"
        saved={savedKey === "appearance"}
        open={addmOpen.appearance}
        onOpenChange={setOne("appearance")}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <TileRow>
            <Tile>
              <TileHeader>
                <TileLabel>Font size</TileLabel>
                <Ecl on={fontSizeOpen} onToggle={() => setFontSizeOpen((v) => !v)} />
              </TileHeader>
              <TileBody $open={fontSizeOpen}>
                <OptionGrid>
                  {FONT_SIZES.map((f) => (
                    <OptionBtn
                      key={f.value}
                      $active={settings.fontSize === f.value}
                      onClick={() => setAndFlash({ fontSize: f.value }, "appearance")}
                    >
                      {f.label}
                    </OptionBtn>
                  ))}
                </OptionGrid>
              </TileBody>
            </Tile>
            <Tile>
              <TileHeader>
                <TileLabel>Font family</TileLabel>
                <Ecl on={fontFamilyOpen} onToggle={() => setFontFamilyOpen((v) => !v)} />
              </TileHeader>
              <TileBody $open={fontFamilyOpen}>
                <OptionGrid>
                  {FONTS.map((f) => (
                    <OptionBtn
                      key={f.value}
                      $active={settings.myFont === f.value}
                      onClick={() => setAndFlash({ myFont: f.value }, "appearance")}
                      style={{ fontFamily: f.css }}
                    >
                      {f.label}
                    </OptionBtn>
                  ))}
                </OptionGrid>
              </TileBody>
            </Tile>
          </TileRow>

          <Tile>
            <TileHeader>
              <TileLabel>Accent color</TileLabel>
              <PreviewSaved data-visible={savedKey === "appearance"}>Saved</PreviewSaved>
              <Ecl on={accentOpen} onToggle={() => setAccentOpen((v) => !v)} />
            </TileHeader>
            <TileBody $open={accentOpen}>
              <PaletteGrid>
                <PaletteCol $bg="dark">
                  <PaletteColLabel $bg="dark">Dark mode</PaletteColLabel>
                  <SwatchRow>
                    {NEON_DARK.map((c) => (
                      <Swatch
                        key={c}
                        $color={c}
                        $selected={darkAccent === c}
                        onClick={() => saveAccent("dark", c)}
                        title={c}
                      />
                    ))}
                  </SwatchRow>
                </PaletteCol>
                <PaletteCol $bg="light">
                  <PaletteColLabel $bg="light">Light mode</PaletteColLabel>
                  <SwatchRow>
                    {NEON_LIGHT.map((c) => (
                      <Swatch
                        key={c}
                        $color={c}
                        $selected={lightAccent === c}
                        onClick={() => saveAccent("light", c)}
                        title={c}
                      />
                    ))}
                  </SwatchRow>
                </PaletteCol>
              </PaletteGrid>
              <PreviewGrid>
                <PreviewCard $bg="dark" $accent={darkAccent} $font={settings.myFont}>
                  <PreviewName $accent={darkAccent} $size={settings.fontSize}>
                    {myProfile?.displayName ?? "You"}
                  </PreviewName>
                  <PreviewBubble $bg="dark" $accent={darkAccent} $size={settings.fontSize}>
                    Hello from the dark side
                  </PreviewBubble>
                </PreviewCard>
                <PreviewCard $bg="light" $accent={lightAccent} $font={settings.myFont}>
                  <PreviewName $accent={lightAccent} $size={settings.fontSize}>
                    {myProfile?.displayName ?? "You"}
                  </PreviewName>
                  <PreviewBubble $bg="light" $accent={lightAccent} $size={settings.fontSize}>
                    Hello from the light side
                  </PreviewBubble>
                </PreviewCard>
              </PreviewGrid>
            </TileBody>
          </Tile>
        </div>
      </AddmSection>

      <AddmSection
        label="Chat Preferences"
        saved={savedKey === "chatprefs"}
        open={addmOpen.chatprefs}
        onOpenChange={setOne("chatprefs")}
      >
        <ToggleRow>
          <ToggleLabel>Show timestamps</ToggleLabel>
          <Toggle $on={settings.showTimestamps} onClick={() => setAndFlash({ showTimestamps: !settings.showTimestamps }, "chatprefs")}>
            <ToggleThumb $on={settings.showTimestamps} />
          </Toggle>
        </ToggleRow>
        {settings.showTimestamps && (
          <TileRow>
            <Tile>
              <TileHeader>
                <TileLabel>Format</TileLabel>
                <Ecl on={formatOpen} onToggle={() => setFormatOpen((v) => !v)} />
              </TileHeader>
              <TileBody $open={formatOpen}>
                {TS_FORMATS.map((f) => (
                  <RadioBtn
                    key={f.value}
                    $active={settings.timestampFormat === f.value}
                    onClick={() => setAndFlash({ timestampFormat: f.value }, "chatprefs")}
                  >
                    <RadioCircle $active={settings.timestampFormat === f.value}>
                      {settings.timestampFormat === f.value && <RadioDot />}
                    </RadioCircle>
                    {f.label}
                  </RadioBtn>
                ))}
              </TileBody>
            </Tile>
            <Tile>
              <TileHeader>
                <TileLabel>Timezone</TileLabel>
                <Ecl on={tzOpen} onToggle={() => setTzOpen((v) => !v)} />
              </TileHeader>
              <TileBody $open={tzOpen}>
                <TzSelect
                  value={settings.timezone}
                  onChange={(e) => setAndFlash({ timezone: e.target.value }, "chatprefs")}
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </TzSelect>
              </TileBody>
            </Tile>
          </TileRow>
        )}
      </AddmSection>

      {isAdmin && (
        <AddmSection
          label={`Chat storage · ${storagePercent}%`}
          open={addmOpen.storage}
          onOpenChange={setOne("storage")}
        >
          <Tile>
            <TileHeader>
              <TileLabel>Usage &amp; cleanup</TileLabel>
              <Ecl on={storageOpen} onToggle={() => setStorageOpen((v) => !v)} />
            </TileHeader>
            <TileBody $open={storageOpen}>
              <StorageBar>
                <StorageFill $pct={storagePercent} />
              </StorageBar>
              <ClearBtn onClick={onClearChat}><TrashIcon size={14} /> Clear All Chat &amp; Files</ClearBtn>
            </TileBody>
          </Tile>
        </AddmSection>
      )}

      <AddmSection
        label="Notifications"
        saved={savedKey === "notifications"}
        open={addmOpen.notifications}
        onOpenChange={setOne("notifications")}
      >
        <ToggleRow>
          <ToggleLabel>Sound on new message</ToggleLabel>
          <Toggle $on={!!settings.soundOnMessage} onClick={() => setAndFlash({ soundOnMessage: !settings.soundOnMessage }, "notifications")}>
            <ToggleThumb $on={!!settings.soundOnMessage} />
          </Toggle>
        </ToggleRow>
        <ToggleRow>
          <ToggleLabel>Desktop notifications</ToggleLabel>
          <Toggle $on={!!settings.desktopNotifications} onClick={() => setAndFlash({ desktopNotifications: !settings.desktopNotifications }, "notifications")}>
            <ToggleThumb $on={!!settings.desktopNotifications} />
          </Toggle>
        </ToggleRow>
        <ToggleRow>
          <ToggleLabel>Mentions only</ToggleLabel>
          <Toggle $on={!!settings.mentionsOnly} onClick={() => setAndFlash({ mentionsOnly: !settings.mentionsOnly }, "notifications")}>
            <ToggleThumb $on={!!settings.mentionsOnly} />
          </Toggle>
        </ToggleRow>
      </AddmSection>

      <AddmSection
        label="Privacy"
        saved={savedKey === "privacy"}
        open={addmOpen.privacy}
        onOpenChange={setOne("privacy")}
      >
        <ToggleRow>
          <ToggleLabel>Send read receipts</ToggleLabel>
          <Toggle $on={settings.sendReadReceipts !== false} onClick={() => setAndFlash({ sendReadReceipts: !(settings.sendReadReceipts !== false) }, "privacy")}>
            <ToggleThumb $on={settings.sendReadReceipts !== false} />
          </Toggle>
        </ToggleRow>
        <ToggleRow>
          <ToggleLabel>Show online status</ToggleLabel>
          <Toggle $on={settings.showOnlineStatus !== false} onClick={() => setAndFlash({ showOnlineStatus: !(settings.showOnlineStatus !== false) }, "privacy")}>
            <ToggleThumb $on={settings.showOnlineStatus !== false} />
          </Toggle>
        </ToggleRow>
        <ToggleRow>
          <ToggleLabel>Send typing indicators</ToggleLabel>
          <Toggle $on={settings.sendTypingIndicators !== false} onClick={() => setAndFlash({ sendTypingIndicators: !(settings.sendTypingIndicators !== false) }, "privacy")}>
            <ToggleThumb $on={settings.sendTypingIndicators !== false} />
          </Toggle>
        </ToggleRow>
      </AddmSection>

      <AddmSection
        label="Interface Controls"
        saved={savedKey === "interface"}
        open={addmOpen.interface}
        onOpenChange={setOne("interface")}
      >
        <ToggleRow>
          <ToggleLabel>
            Auto-hide drawer knobs
            <div style={{ fontSize: "0.625rem", color: "var(--t-textGhost)", marginTop: "0.25rem", fontWeight: 400 }}>
              When on, side drawer knobs (and the Legend knob) stay hidden. Move the mouse, scroll, or press a key to reveal them; they hide again after 3 seconds.
            </div>
          </ToggleLabel>
          <Toggle
            $on={drawerKnobsAutoHide}
            onClick={() => {
              const next = !drawerKnobsAutoHide;
              setDrawerKnobsAutoHide(next);
              setAutoHide(next);
              flashSaved("interface");
            }}
          >
            <ToggleThumb $on={drawerKnobsAutoHide} />
          </Toggle>
        </ToggleRow>
        {isAdmin && DEV_SWITCHER_ENABLED && (
          <ToggleRow>
            <ToggleLabel>
              DEV MODE drawer
              <div style={{ fontSize: "0.625rem", color: "var(--t-textGhost)", marginTop: "0.25rem", fontWeight: 400 }}>
                Show the cyan DEV tab on the left edge. Use it to switch effective user — every API route and page will see the impersonated identity. Dev-only; scoped to this browser.
              </div>
            </ToggleLabel>
            <Toggle
              $on={devDrawerOn}
              onClick={() => {
                const next = !devDrawerOn;
                setDevDrawerOnState(next);
                writeDevDrawerOn(next);
                flashSaved("interface");
              }}
            >
              <ToggleThumb $on={devDrawerOn} />
            </Toggle>
          </ToggleRow>
        )}
      </AddmSection>

      {isAdmin && (
        <AddmSection
          label="Talk-to-text"
          open={addmOpen.talk}
          onOpenChange={setOne("talk")}
        >
          <Tile>
            <TileHeader>
              <TileLabel>Model size</TileLabel>
            </TileHeader>
            <TileBody $open={true}>
              <TzSelect
                value={settings.whisperModel ?? "base.en"}
                onChange={(e) => set({ whisperModel: e.target.value as NonNullable<ChatSettings["whisperModel"]> })}
              >
                {WHISPER_MODELS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}{m.note ? ` — ${m.note}` : ""}
                  </option>
                ))}
              </TzSelect>
              <div style={{ fontSize: "0.625rem", color: "var(--t-textGhost)", marginTop: "0.35rem" }}>
                Bigger models are more accurate but slower. Missing models must be downloaded via
                {" "}<code>bash models/download-ggml-model.sh &lt;name&gt;</code> in the whisper.cpp dir.
              </div>
            </TileBody>
          </Tile>
        </AddmSection>
      )}

      <SignOutRow>
        <HintText>Signed in as <strong>{currentUser}</strong></HintText>
        <SignOutBtn onClick={async () => { clearAllDrawerState(); await fetch("/api/auth/logout", { method: "POST" }).catch(() => {}); signOut({ callbackUrl: "/login" }); }}>
          <span>⏏</span> Sign out
        </SignOutBtn>
      </SignOutRow>
    </Section>
  );
}

/* ── Members tab ───────────────────────────────────────────────── */

function MembersTab({
  profiles,
  currentUser,
  isAdmin,
  onRoleChange,
  onTerminalToggle,
}: {
  profiles: MemberProfile[];
  currentUser: string;
  isAdmin: boolean;
  onRoleChange: (username: string, role: UserRole) => Promise<void>;
  onTerminalToggle: (username: string, enabled: boolean) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [changing, setChanging] = useState<string | null>(null);
  const [termChanging, setTermChanging] = useState<string | null>(null);

  const handleTermToggle = async (username: string, enabled: boolean) => {
    setTermChanging(username);
    await onTerminalToggle(username, enabled);
    setTermChanging(null);
  };

  const filtered = profiles.filter((p) => {
    const q = query.toLowerCase();
    return (
      p.displayName.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / MEMBERS_PER_PAGE));
  const pageItems = filtered.slice(page * MEMBERS_PER_PAGE, (page + 1) * MEMBERS_PER_PAGE);

  useEffect(() => {
    setPage(0);
  }, [query]);

  const handleRoleChange = async (username: string, role: UserRole) => {
    setChanging(username);
    await onRoleChange(username, role);
    setChanging(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <SearchWrap>
        <SearchIcon>🔍</SearchIcon>
        <SearchInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search members…"
        />
        {query && <SearchClear onClick={() => setQuery("")}>✕</SearchClear>}
      </SearchWrap>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {pageItems.length === 0 ? (
          <p style={{ fontSize: "0.75rem", color: "var(--t-textGhost)", textAlign: "center", padding: "1.5rem 0" }}>
            No members found.
          </p>
        ) : (
          pageItems.map((p) => {
            const isSelf = p.username === currentUser;
            const canChangeRole = isAdmin && !isSelf;
            return (
              <MemberCard key={p.username} $accent={p.accentColor} $self={isSelf}>
                <UserAvatar profile={p} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <MemberName>{p.displayName}</MemberName>
                    {isSelf && <MemberYou>(you)</MemberYou>}
                    <RoleBadge $admin={p.role === "admin"}>{p.role}</RoleBadge>
                  </div>
                  <MemberEmail>{p.email}</MemberEmail>
                </div>
                {canChangeRole ? (
                  <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.375rem" }}>
                    {changing === p.username ? (
                      <SavingText>Saving…</SavingText>
                    ) : (
                      <RoleSelect
                        value={p.role}
                        onChange={(e) => handleRoleChange(p.username, e.target.value as UserRole)}
                      >
                        <option value="admin">Admin</option>
                        <option value="employee">Employee</option>
                      </RoleSelect>
                    )}
                    {p.role === "admin" ? (
                      <TermAccessHint title="Admins always have terminal access">
                        ⌘ Terminal · always
                      </TermAccessHint>
                    ) : termChanging === p.username ? (
                      <SavingText>Saving…</SavingText>
                    ) : (
                      <TermAccessRow>
                        <TermAccessLabel>⌘ Terminal</TermAccessLabel>
                        <Toggle
                          $on={!!p.terminalAccess}
                          onClick={() => handleTermToggle(p.username, !p.terminalAccess)}
                          title={p.terminalAccess ? "Revoke terminal access" : "Grant terminal access"}
                        >
                          <ToggleThumb $on={!!p.terminalAccess} />
                        </Toggle>
                      </TermAccessRow>
                    )}
                  </div>
                ) : (
                  <div style={{ flexShrink: 0, width: 72 }} />
                )}
              </MemberCard>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <PagerRow>
          <PagerBtn disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            ←
          </PagerBtn>
          <PagerInfo>
            {page + 1} / {totalPages}
            <span style={{ color: "var(--t-textGhost)", marginLeft: "0.375rem" }}>
              ({filtered.length} member{filtered.length !== 1 ? "s" : ""})
            </span>
          </PagerInfo>
          <PagerBtn
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            →
          </PagerBtn>
        </PagerRow>
      )}
    </div>
  );
}

/* ── Main modal ────────────────────────────────────────────────── */

type ModalTab = "settings" | "members";

export default function ChatSettingsModal({
  settings,
  onSettingsChange,
  profiles,
  currentUser,
  storagePercent,
  onClearChat,
  onClose,
  onProfileRefresh,
}: {
  settings: ChatSettings;
  onSettingsChange: (s: ChatSettings) => void;
  profiles: MemberProfile[];
  currentUser: string;
  storagePercent: number;
  onClearChat: () => void;
  onClose: () => void;
  onProfileRefresh: () => void;
}) {
  useModalLifecycle();
  const [tab, setTab] = useState<ModalTab>("settings");

  const myProfile = profiles.find((p) => p.username === currentUser);
  const isAdmin = myProfile?.role === "admin";

  const handleRoleChange = useCallback(
    async (username: string, role: UserRole) => {
      await fetch("/api/users/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, role }),
      });
      onProfileRefresh();
    },
    [onProfileRefresh]
  );

  const handleTerminalToggle = useCallback(
    async (username: string, enabled: boolean) => {
      await fetch(`/api/admin/office-staff/${encodeURIComponent(username)}/terminal-access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled }),
      });
      onProfileRefresh();
    },
    [onProfileRefresh]
  );

  useEscapeToClose({ open: true, onClose });

  return (
    <>
      <Backdrop onClick={onClose} />
      <Modal>
        <Header>
          <TabGroup>
            {(
              [
                { id: "settings", label: "⚙ Settings" },
                { id: "members", label: "👥 Members" },
              ] as { id: ModalTab; label: string }[]
            ).map((t) => (
              <TabBtn key={t.id} $active={tab === t.id} onClick={() => setTab(t.id)}>
                {t.label}
              </TabBtn>
            ))}
          </TabGroup>
          {tab === "members" && <CountBadge>{profiles.length}</CountBadge>}
          <div style={{ marginLeft: "auto" }}>
            <NeonX accent="pink" onClick={onClose} title="Close" />
          </div>
        </Header>

        <Body>
          {tab === "settings" && (
            <SettingsTab
              settings={settings}
              onChange={onSettingsChange}
              currentUser={currentUser}
              myProfile={myProfile}
              isAdmin={isAdmin}
              storagePercent={storagePercent}
              onClearChat={onClearChat}
              onProfileRefresh={onProfileRefresh}
            />
          )}
          {tab === "members" && (
            <MembersTab
              profiles={profiles}
              currentUser={currentUser}
              isAdmin={isAdmin}
              onRoleChange={handleRoleChange}
              onTerminalToggle={handleTerminalToggle}
            />
          )}
        </Body>
      </Modal>
    </>
  );
}
