"use client";

import { SectionCard, SectionCardBody, SectionCardSub, SectionCardTitle, TileButton, TileButtonIcon, TileButtonLabel, TileButtonSub, TileCaption, TileDemoRow, TileDemoWrap } from "./Tile.styles";
import { Highlight } from "./shared";

export function TileDemo() {
  const accent = "#ff4ecb"; // sandbox pink — change this hex, everything cascades
  return (
    <TileDemoWrap>
      <TileDemoRow>
        <Highlight label="Tile">
          <SectionCard $accent={accent}>
            <SectionCardTitle>Section</SectionCardTitle>
            <SectionCardSub>Things sit in here</SectionCardSub>
            <SectionCardBody>
              Non-clickable container. Always-on ambient glow. Wrap each logical
              section of a modal or page in one of these.
            </SectionCardBody>
          </SectionCard>
        </Highlight>
      </TileDemoRow>
      <TileCaption>A Tile is a container — things sit on it, it doesn&apos;t launch.</TileCaption>
    </TileDemoWrap>
  );
}

export function TileButtonDemo() {
  const accent = "#ff4ecb"; // sandbox pink — change this hex, everything cascades
  return (
    <TileDemoWrap>
      <TileDemoRow>
        <Highlight label="TileButton">
          <TileButton $accent={accent} type="button">
            <TileButtonIcon>⚡</TileButtonIcon>
            <TileButtonLabel>Launch</TileButtonLabel>
            <TileButtonSub>Clickable</TileButtonSub>
          </TileButton>
        </Highlight>
      </TileDemoRow>
      <TileCaption>Clickable launcher. Hover bumps bg + adds outer glow.</TileCaption>
    </TileDemoWrap>
  );
}
