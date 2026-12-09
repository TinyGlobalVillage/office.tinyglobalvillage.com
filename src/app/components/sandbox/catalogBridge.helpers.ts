import {
  ZONES,
  CATEGORIES as CATALOG_META,
} from "@tgv/module-page-editor/editor/component-library/metadata";
import type { ComponentEntry } from "@tgv/module-page-editor/editor/component-library/types";
import { siteGroupLabel } from "@tgv/module-page-editor/editor/component-library/catalogGroups";

export const ZONE_LABEL: Record<string, string> = Object.fromEntries(
  ZONES.map((z) => [z.id, z.label]),
);
export const CAT_META: Record<string, (typeof CATALOG_META)[number]> =
  Object.fromEntries(CATALOG_META.map((c) => [c.id, c]));

/** Sidebar group label for a catalog entry — zone-qualified so the page blocks
 *  cluster by zone and never collide with the hand-coded primitive categories
 *  (Buttons, Toggles, …). e.g. "Sections: Banners", "Header: Announcement Bar".
 *  The zone is derived from the CATEGORY's own meta (not the entry) so the label
 *  is always identical to the one CATALOG_CATEGORIES emits. */
export function categoryLabelFor(entry: ComponentEntry): string {
  // A site's own components (ComponentEntry.site) file under a folder named after the site — "Stepcenter".
  if (entry.site) return siteGroupLabel(entry.site);
  const meta = CAT_META[entry.category];
  const zoneId = meta?.zone ?? entry.zone;
  const zoneLabel = ZONE_LABEL[zoneId] ?? String(zoneId);
  const catLabel = meta?.label ?? String(entry.category);
  return `${zoneLabel}: ${catLabel}`;
}

/** Read-only "code" snippet shown in the modal's code pane for a catalog block. */
export function codeSnippetFor(entry: ComponentEntry): string {
  let defaults: string;
  try {
    defaults = JSON.stringify(entry.defaultProps ?? {}, null, 2);
  } catch {
    defaults = "/* defaultProps not JSON-serializable */";
  }
  return [
    `// Page-editor catalog block "${entry.id}" — rendered live from its defaultProps.`,
    `// README: ${entry.readmePath}`,
    ``,
    `<Render props={defaultProps} />`,
    ``,
    `const defaultProps = ${defaults};`,
  ].join("\n");
}
