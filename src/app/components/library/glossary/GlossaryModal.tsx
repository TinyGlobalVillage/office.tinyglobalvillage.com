"use client";
/**
 * Glossary — Library → Glossary. Named TGV concepts, each with a mock demo and
 * a pointer to where the real thing lives.
 *
 * Deliberately a READER, not a workbench: nothing here is composable, so there
 * are no controls, no save, no deploy. Things you build with live in the
 * Sandbox; things you're being taught live here.
 */
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState } from "react";
import { useModalLifecycle } from "../../../lib/drawerKnobs";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalSubtitle,
  ModalBody,
  DrawerTitle,
} from "../../../styled";
import NeonX from "../../NeonX";
import { GLOSSARY } from "./glossaryEntries";
import { Layout, List, ListItem, TermChip, Detail, DetailTitle, DemoArea, Label, Body, Canonical } from "./GlossaryModal.styles";

export default function GlossaryModal({ onClose }: { onClose: () => void }) {
  useModalLifecycle();
  useEscapeToClose({ open: true, onClose });
  const [activeKey, setActiveKey] = useState<string>(GLOSSARY[0]?.key ?? "");
  const active = GLOSSARY.find((g) => g.key === activeKey) ?? GLOSSARY[0] ?? null;

  return (
    <ModalBackdrop onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <ModalContainer onMouseDown={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <DrawerTitle>Glossary</DrawerTitle>
            <ModalSubtitle>
              {GLOSSARY.length} named concepts — what a term means and where it lives
            </ModalSubtitle>
          </ModalHeaderLeft>
          <NeonX accent="violet" size="sm" onClick={onClose} title="Close" />
        </ModalHeader>

        <ModalBody>
          <Layout>
            <List>
              {GLOSSARY.map((g) => (
                <ListItem
                  key={g.key}
                  $active={g.key === active?.key}
                  onClick={() => setActiveKey(g.key)}
                >
                  <TermChip>{g.term}</TermChip>
                  <span>{g.name}</span>
                </ListItem>
              ))}
            </List>

            {active && (
              <Detail>
                <DetailTitle>
                  <TermChip>{active.term}</TermChip>
                  {active.name}
                </DetailTitle>
                <DemoArea>
                  <active.Demo />
                </DemoArea>
                <Label>What it is</Label>
                <Body>{active.summary}</Body>
                <Label>How you meet it</Label>
                <Body>{active.usage}</Body>
                <Label>Canonical</Label>
                <Canonical>{active.canonical}</Canonical>
              </Detail>
            )}
          </Layout>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
