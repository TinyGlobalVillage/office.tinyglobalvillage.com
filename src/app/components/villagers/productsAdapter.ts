// Office's adapter for the shared PlatformProductsPanel: proxies to HQ through Office's
// /api/admin/villagers/platform-* routes (Office holds no Stripe keys — see products-proxy.ts).
import type { PlatformProductsAdapter } from "@tgv/module-component-library/components/products/PlatformProductsPanel";

async function jsonOrThrow(r: Response, fallback: string) {
  if (!r.ok) {
    const d = (await r.json().catch(() => ({}))) as { error?: string };
    throw new Error(d.error ?? fallback);
  }
  return r.json();
}

// The intersection keeps this compiling against a module-component-library dist that predates
// the optional `listFeatureCatalog` (the panel simply ignores it there).
export const officeAdapter: PlatformProductsAdapter & {
  listFeatureCatalog?: () => Promise<{ key: string; label: string; group?: string }[]>;
} = {
  listPlans: async () =>
    (
      await jsonOrThrow(
        await fetch("/api/admin/villagers/platform-products", { cache: "no-store" }),
        "Failed to load plans",
      )
    ).platformProducts ?? [],
  createPlan: async (input) => {
    await jsonOrThrow(
      await fetch("/api/admin/villagers/platform-products", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Create failed",
    );
  },
  updatePlan: async (id, input) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/platform-products/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Update failed",
    );
  },
  deletePlan: async (id) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/platform-products/${id}`, { method: "DELETE" }),
      "Delete failed",
    );
  },
  listAddons: async () =>
    (
      await jsonOrThrow(
        await fetch("/api/admin/villagers/platform-addons", { cache: "no-store" }),
        "Failed to load add-ons",
      )
    ).platformAddons ?? [],
  createAddon: async (input) => {
    await jsonOrThrow(
      await fetch("/api/admin/villagers/platform-addons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Create failed",
    );
  },
  updateAddon: async (id, input) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/platform-addons/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Update failed",
    );
  },
  deleteAddon: async (id) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/platform-addons/${id}`, { method: "DELETE" }),
      "Delete failed",
    );
  },
  // Dashboard feature catalog (HQ registry) for the plan / add-on Features picker — HQ's
  // platform-products GET carries it beside the rows (migration 0172).
  listFeatureCatalog: async () =>
    (
      await jsonOrThrow(
        await fetch("/api/admin/villagers/platform-products", { cache: "no-store" }),
        "Failed to load features",
      )
    ).featureCatalog ?? [],
};
