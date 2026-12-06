"use client";

// FontLibraryHost — Modules → Fonts (t490). Mounts the shared FontLibraryPanel (the same panel tgv.com's house
// editor opens) against Office's own /api/admin/fonts/library routes, which read and write tgv_db's font_library
// directly. apiBase "" = same origin.
import FontLibraryPanel from "@tgv/module-page-editor/editor/page-editor/fonts/FontLibraryPanel";

export default function FontLibraryHost() {
  return <FontLibraryPanel apiBase="" />;
}
