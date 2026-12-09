"use client";

import { usePaneUrl } from "@/app/lib/tileUrl";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState } from "react";
import LibraryIcon from "./LibraryIcon";
import { colors } from "../theme";
import { useModalLifecycle } from "../lib/drawerKnobs";
import { ModalBackdrop, ModalHeader, ModalHeaderLeft, ModalSubtitle, ModalBody, DrawerTitle } from "../styled";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import SkillLibraryModal from "./SkillLibraryModal";
import PlaybookLibraryModal from "./PlaybookLibraryModal";
import UtilsLibraryModal from "./UtilsLibraryModal";
import GlossaryModal from "./library/glossary/GlossaryModal";
import { livingLibraryUrl } from "./modules/livingLibraryUrl";
import { FsContainer, CtrlBtn, HeaderRight, Grid, Card, CardHeader, CardTitle, StatusBadge, CardBody } from "./LibraryModal.styles";

const SECTIONS = [
  { title: "Component Library", body: "The living library — every component the fleet's editor picker offers, edited live in the real editor. Opens on tinyglobalvillage.com in a new tab; Save keeps a staff draft, Publish ships to the fleet.", status: "live" },
  { title: "Skill Library", body: "Domain skills the agent can consult: opensrs, fastmail, swisseph, and more as they're added.", status: "live" },
  { title: "Playbook Library", body: "Reusable runbooks: gitrefuse, dep-check, deploy flows, incident response.", status: "live" },
  { title: "Utils Library", body: "Developer & niche tooling — feature worktrees today; default home for new RCS / Office utilities going forward.", status: "live" },
  { title: "Asset Library", body: "Logos, icons, brand colors, copy snippets — single source of truth for TGV + Refusionist.", status: "planned" },
  { title: "Glossary", body: "Named TGV concepts — what a term means and where the real thing lives. Explainers, not building blocks: things you compose live in the Sandbox.", status: "live" },
  { title: "Knowledge Library", body: "Long-form references — Human Design corpus, registrar protocols, infra docs.", status: "live" },
];

export default function LibraryModal({
  onClose,
  initialChild,
}: {
  onClose: () => void;
  /** Open straight to one shelf — a search result for a child surface. */
  initialChild?: string;
}) {
  useModalLifecycle();
  const [fullscreen, setFullscreen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(initialChild === "skills");
  const [playbooksOpen, setPlaybooksOpen] = useState(initialChild === "playbooks");
  const [utilsLibraryOpen, setUtilsLibraryOpen] = useState(initialChild === "utils");
  const [glossaryOpen, setGlossaryOpen] = useState(initialChild === "glossary");
  usePaneUrl("Library", skillsOpen ? "skills" : playbooksOpen ? "playbooks" : utilsLibraryOpen ? "utils" : glossaryOpen ? "glossary" : null);
  // A search result names a shelf; open it with the Library, not after it.

  useEscapeToClose({ open: true, onClose });

  // When a nested modal (Component Library / Skill / Playbook) is open,
  // drop the LibraryModal backdrop below the nested PanelBackdrop (z-index
  // 65 in styled.ts) so the nested modal renders ON TOP. Without this,
  // LibraryModal's z-index 100 covers the nested one.
  // The Component Library card is a DOOR, not a nested modal: the living
  // library is the tgv.com Page Editor in library mode (new tab, same member
  // session). Decoupled from the Sandbox 2026-10-22. Called straight from the
  // click handler so the popup blocker treats it as a user gesture.
  const openLivingLibrary = () => {
    window.open(livingLibraryUrl(), "_blank");
  };

  const nestedOpen = skillsOpen || playbooksOpen || utilsLibraryOpen;
  const backdropStyle = nestedOpen ? { zIndex: 50 } : undefined;

  return (
    <>
      <ModalBackdrop onClick={onClose} style={backdropStyle}>
        <FsContainer $fs={fullscreen} $accent="violet" $maxWidth="48rem" onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <ModalHeaderLeft>
              <LibraryIcon size={28} color={colors.violet} />
              <div>
                <DrawerTitle $accent="violet">Library</DrawerTitle>
                <ModalSubtitle>Catalog of every reusable asset across TGV + Refusionist</ModalSubtitle>
              </div>
            </ModalHeaderLeft>
            <HeaderRight>
              <Tooltip accent={colors.violet} label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
                <CtrlBtn
                  $active={fullscreen}
                  onClick={() => setFullscreen((v) => !v)}
                  aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
                >
                  {fullscreen ? "⊡" : "⊞"}
                </CtrlBtn>
              </Tooltip>
              <Tooltip accent={colors.violet} label="Close (Esc)">
                <NeonX accent="violet" onClick={onClose} />
              </Tooltip>
            </HeaderRight>
          </ModalHeader>
          <ModalBody>
            <Grid>
              {SECTIONS.map((s) => {
                const onOpen =
                  s.title === "Component Library" && s.status === "live" ? openLivingLibrary
                  : s.title === "Skill Library" && s.status === "live" ? () => setSkillsOpen(true)
                  : s.title === "Playbook Library" && s.status === "live" ? () => setPlaybooksOpen(true)
                  : s.title === "Utils Library" && s.status === "live" ? () => setUtilsLibraryOpen(true)
                  : s.title === "Glossary" && s.status === "live" ? () => setGlossaryOpen(true)
                  : null;
                const isClickable = onOpen !== null;
                return (
                  <Card
                    key={s.title}
                    onClick={isClickable ? onOpen : undefined}
                    style={{ cursor: isClickable ? "pointer" : "default" }}
                    role={isClickable ? "button" : undefined}
                    tabIndex={isClickable ? 0 : undefined}
                    onKeyDown={isClickable ? (e) => { if (e.key === "Enter" || e.key === " ") onOpen!(); } : undefined}
                  >
                    <CardHeader>
                      <CardTitle>{s.title}</CardTitle>
                      <StatusBadge $status={s.status}>{s.status}</StatusBadge>
                    </CardHeader>
                    <CardBody>{s.body}</CardBody>
                  </Card>
                );
              })}
            </Grid>
          </ModalBody>
        </FsContainer>
      </ModalBackdrop>
      <SkillLibraryModal open={skillsOpen} onClose={() => setSkillsOpen(false)} />
      {playbooksOpen && <PlaybookLibraryModal onClose={() => setPlaybooksOpen(false)} />}
      {utilsLibraryOpen && <UtilsLibraryModal onClose={() => setUtilsLibraryOpen(false)} />}
      {glossaryOpen && <GlossaryModal onClose={() => setGlossaryOpen(false)} />}
    </>
  );
}
