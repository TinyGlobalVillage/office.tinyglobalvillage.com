"use client";

import { usePaneUrl } from "@/app/lib/tileUrl";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState, useEffect } from "react";
import ClaudeIcon from "./ClaudeIcon";
import ClaudeChatModal from "./ClaudeChatModal";
import ClaudeGuideModal from "./ClaudeGuideModal";
import ClaudeFilesModal from "./ClaudeFilesModal";
import ClaudeVocabModal from "./ClaudeVocabModal";
import { colors } from "../../theme";
import { DrawerTitle } from "../../styled";
import NeonX from "../NeonX";
import Tooltip from "../ui/Tooltip";
import { useModalLifecycle } from "../../lib/drawerKnobs";
import { Backdrop, Panel, CtrlBtn, Header, Sub, Grid, Tile, TileIcon, TileTitle, TileSub } from "./ClaudeMenuModal.styles";

type SubModal = null | "chat" | "guide" | "files" | "vocab";

const tiles: Array<{ key: Exclude<SubModal, null>; title: string; subtitle: string; icon: string }> = [
  { key: "chat",  title: "Chat",       subtitle: "Talk to Claude",                icon: "💬" },
  { key: "guide", title: "Learn",      subtitle: "How to work with Claude",       icon: "📖" },
  { key: "files", title: "Files",      subtitle: "Global ~/.claude/ config",      icon: "🗂️" },
  { key: "vocab", title: "Vocabulary", subtitle: "Named UI patterns + shorthand", icon: "🔤" },
];

/** A dashboard search for "Vocabulary" should land ON the vocabulary tool, not
 *  on the menu that contains it (OFFICE_CHILDREN → detail). Anything that isn't
 *  one of the four tool keys opens the menu, which is the safe fallback. */
function toolFromDetail(detail?: string): SubModal {
  return tiles.some((t) => t.key === detail) ? (detail as SubModal) : null;
}

export default function ClaudeMenuModal({
  onClose,
  initialTool,
}: {
  onClose: () => void;
  initialTool?: string;
}) {
  useModalLifecycle();
  const [sub, setSub] = useState<SubModal>(() => toolFromDetail(initialTool));
  usePaneUrl("Claude", sub);
  const [fullscreen, setFullscreen] = useState(false);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (sub) { setSub(null); return; }
      onClose();
    },
  });

  return (
    <>
      {sub === "chat"  && <ClaudeChatModal  onClose={() => setSub(null)} />}
      {sub === "guide" && <ClaudeGuideModal onClose={() => setSub(null)} />}
      {sub === "files" && <ClaudeFilesModal onClose={() => setSub(null)} />}
      {sub === "vocab" && <ClaudeVocabModal onClose={() => setSub(null)} />}

      <Backdrop onClick={onClose} />
      <Panel $fs={fullscreen}>
        <Header>
          <ClaudeIcon size={28} color={colors.orange} />
          <div style={{ flex: 1 }}>
            <DrawerTitle $accent="orange">Claude</DrawerTitle>
            <Sub>Pick a tool — chat, guide, file browser, or vocabulary.</Sub>
          </div>
          <Tooltip accent={colors.orange} label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
            <CtrlBtn
              $active={fullscreen}
              onClick={() => setFullscreen((v) => !v)}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {fullscreen ? "⊡" : "⊞"}
            </CtrlBtn>
          </Tooltip>
          <Tooltip accent={colors.orange} label="Close (Esc)">
            <NeonX accent="orange" onClick={onClose} />
          </Tooltip>
        </Header>
        <Grid>
          {tiles.map((t) => (
            <Tile key={t.key} onClick={() => setSub(t.key)}>
              <TileIcon>{t.icon}</TileIcon>
              <TileTitle>{t.title}</TileTitle>
              <TileSub>{t.subtitle}</TileSub>
            </Tile>
          ))}
        </Grid>
      </Panel>
    </>
  );
}
