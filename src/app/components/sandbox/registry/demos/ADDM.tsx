"use client";

import { useState } from "react";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { AddmBodyDemo, AddmBodyItem, AddmCountDemo, AddmDemoWrap, AddmHeaderDemo, AddmLabelDemo } from "./ADDM.styles";
import { Highlight } from "./shared";
import { DrawerCaption, DrawerWrap } from "./shared.styles";

function AddmDemoGroup({ label, items, defaultOpen }: { label: string; items: string[]; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <AddmHeaderDemo $open={open} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <AddmLabelDemo>{label}</AddmLabelDemo>
        <AddmCountDemo>{items.length}</AddmCountDemo>
        <AddmToggle open={open} />
      </AddmHeaderDemo>
      <AddmBodyDemo $open={open}>
        {items.map((it) => <AddmBodyItem key={it}>{it}</AddmBodyItem>)}
      </AddmBodyDemo>
    </div>
  );
}

export function ADDMDemo() {
  return (
    <DrawerWrap>
      <Highlight label="ADDM">
        <AddmDemoWrap>
          <AddmDemoGroup label="Menus" defaultOpen={true} items={["FrontDeskDrawer", "ChatsDrawer", "Drawer", "Dropdown Menu"]} />
          <AddmDemoGroup label="Navigation" defaultOpen={false} items={["ACR", "GPG", "Scrollbar"]} />
          <AddmDemoGroup label="Toggles" defaultOpen={true} items={["DTog", "ECL", "Eyeball", "Lightswitch"]} />
        </AddmDemoWrap>
      </Highlight>
      <DrawerCaption>Whole row is the hit target. Click anywhere on a header to toggle the +/− AddmToggle AND collapse/expand the body together.</DrawerCaption>
    </DrawerWrap>
  );
}

export function ADDMTileDemo() {
  return (
    <DrawerWrap>
      <Highlight label="ADDM-tile">
        <AddmDemoWrap>
          <div>
            <AddmHeaderDemo as="div" $open style={{ cursor: "default" }}>
              <AddmLabelDemo>Create a course</AddmLabelDemo>
            </AddmHeaderDemo>
            <AddmBodyDemo $open>
              <AddmBodyItem>Course title… [Create]</AddmBodyItem>
            </AddmBodyDemo>
          </div>
          <AddmDemoGroup label="All My Courses" defaultOpen={false} items={["Intro to Sound", "Breathwork 101"]} />
        </AddmDemoWrap>
      </Highlight>
      <DrawerCaption>Always open: same box and header as an ADDM, no +/−, nothing to collapse.</DrawerCaption>
    </DrawerWrap>
  );
}
