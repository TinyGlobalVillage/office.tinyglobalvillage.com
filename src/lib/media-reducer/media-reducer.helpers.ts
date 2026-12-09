// Media Reducer naming helpers — pure string shaping for the tenant CDN upload
// (/api/media-reducer/upload). Moved out of the route verbatim (t359, split-rules R7).

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function randomHex(n = 8): string {
  return Math.random().toString(36).slice(2, 2 + n);
}

export function sanitizeBucket(p: string): string {
  return p.replace(/[^a-z0-9._-]/gi, "-").replace(/-+/g, "-").slice(0, 60);
}
