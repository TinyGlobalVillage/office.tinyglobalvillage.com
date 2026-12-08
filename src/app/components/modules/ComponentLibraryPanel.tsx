"use client";

// Modules → Component Library. The living library itself is the tgv.com Page
// Editor in library mode (a NEW TAB — the editor is a full-window harness and
// has no business inside the Office page-modal iframe). This panel explains
// the contract and holds the door. A plain anchor, not window.open: a blocked
// popup reads as "the button does nothing" (ModuleStorefrontPanel's lesson).

import { livingLibraryUrl } from "./livingLibraryUrl";
import { Wrap, Lead, Steps, Door, Foot } from "./ComponentLibraryPanel.styles";

export default function ComponentLibraryPanel() {
  const href = livingLibraryUrl();
  return (
    <Wrap>
      <Lead>
        Every component the fleet&apos;s editor picker offers, editable in the real
        Page Editor. The taskbar lists the components by category; open one and
        its atom layers are the canvas. Drag a row between categories to re-group
        it, add your own categories, rename, duplicate, hide or delete.
      </Lead>
      <Steps>
        <li>
          <strong>Save</strong> keeps a staff-only draft — exactly like a page draft.
          Members keep seeing the published version.
        </li>
        <li>
          <strong>Publish library</strong> ships every draft and the category layout
          to the whole fleet at once. Pages that already placed a component are
          never touched.
        </li>
        <li>
          Classic entries (no atom layers yet) are listed greyed out — they can be
          moved and hidden but not opened until converted.
        </li>
      </Steps>
      <Door href={href} target="_blank" rel="noopener">
        Open the living library ↗
      </Door>
      <Foot>
        Opens on tinyglobalvillage.com in a new tab, signed in as you. Staff
        superadmins only.
      </Foot>
    </Wrap>
  );
}
