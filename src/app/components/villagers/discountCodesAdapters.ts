// Office's adapters for the shared Codes panels: each proxies to HQ through Office's
// /api/admin/villagers/* routes (Office holds no Stripe keys).
import type { PlatformReferralAdapter } from "@tgv/module-component-library/components/discounts/PlatformReferralCodesPanel";
import type {
  InviteCodesAdapter, SiteInvite, InviteCodeGroup, InviteSuggestion,
} from "@tgv/module-storefront/components/StorefrontContainer";
import type { PlatformDiscountAdapter } from "@tgv/module-component-library/components/discounts/PlatformDiscountCodesPanel";

async function jsonOrThrow(r: Response, fallback: string) {
  if (!r.ok) {
    const d = (await r.json().catch(() => ({}))) as { error?: string };
    throw new Error(d.error ?? fallback);
  }
  return r.json();
}

export const officeAdapter: PlatformDiscountAdapter = {
  listCodes: async () =>
    (
      await jsonOrThrow(
        await fetch("/api/admin/villagers/promo-codes", { cache: "no-store" }),
        "Failed to load codes",
      )
    ).promoCodes ?? [],
  listTargets: async () =>
    (
      await jsonOrThrow(
        await fetch("/api/admin/villagers/promo-codes/targets", { cache: "no-store" }),
        "Failed to load targets",
      )
    ).targets ?? [],
  createCode: async (input) => {
    await jsonOrThrow(
      await fetch("/api/admin/villagers/promo-codes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Create failed",
    );
  },
  setActive: async (id, active) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/promo-codes/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active }),
      }),
      "Update failed",
    );
  },
  deleteCode: async (id) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/promo-codes/${id}`, { method: "DELETE" }),
      "Delete failed",
    );
  },
};

type ReferralRow = {
  id: string;
  code: string;
  ownerName?: string | null;
  tokenReward?: number;
  signupBonus?: number;
  maxUses?: number | null;
  usedCount?: number;
  active?: boolean;
  expiresAt?: string | null;
};

export const referralAdapter: PlatformReferralAdapter = {
  listCodes: async () => {
    const d = await jsonOrThrow(
      await fetch("/api/admin/villagers/referral-codes", { cache: "no-store" }),
      "Failed to load referral codes",
    );
    return ((d.referralCodes ?? []) as ReferralRow[]).map((r) => ({
      id: r.id,
      code: r.code,
      ownerName: r.ownerName ?? null,
      tokenReward: r.tokenReward ?? 0,
      signupBonus: r.signupBonus ?? 0,
      maxUses: r.maxUses ?? null,
      usedCount: r.usedCount ?? 0,
      active: r.active ?? true,
      expiresAt: r.expiresAt ?? null,
    }));
  },
  createCode: async (input) => {
    await jsonOrThrow(
      await fetch("/api/admin/villagers/referral-codes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
      "Create failed",
    );
  },
  setActive: async (id, active) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/referral-codes/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active }),
      }),
      "Update failed",
    );
  },
  deleteCode: async (id) => {
    await jsonOrThrow(
      await fetch(`/api/admin/villagers/referral-codes/${id}`, { method: "DELETE" }),
      "Delete failed",
    );
  },
};

const invitePost = async (body: Record<string, unknown>) =>
  jsonOrThrow(
    await fetch("/api/admin/villagers/invite-codes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    "Request failed",
  );

export const inviteAdapter: InviteCodesAdapter = {
  list: async () =>
    ((
      await jsonOrThrow(
        await fetch("/api/admin/villagers/invite-codes", { cache: "no-store" }),
        "Failed to load invite codes",
      )
    ).invites ?? []) as SiteInvite[],
  create: (input, send) => invitePost({ op: "create", input, send }),
  send: async (id) => { await invitePost({ op: "send", id }); },
  setActive: async (id, active) => { await invitePost({ op: "setActive", id, active }); },
  // Groups ride the same list call; suggestions have their own read (Bring a neighbour → approve here).
  listGroups: async () =>
    ((
      await jsonOrThrow(
        await fetch("/api/admin/villagers/invite-codes", { cache: "no-store" }),
        "Failed to load invite groups",
      )
    ).groups ?? []) as InviteCodeGroup[],
  createGroup: async (name) => (await invitePost({ op: "group.create", name })).group as InviteCodeGroup,
  listSuggestions: async () =>
    ((
      await jsonOrThrow(
        await fetch("/api/admin/villagers/invite-codes/suggestions", { cache: "no-store" }),
        "Failed to load suggestions",
      )
    ).suggestions ?? []) as InviteSuggestion[],
  approveSuggestion: (id) => invitePost({ op: "suggestion.approve", id }),
  declineSuggestion: async (id) => { await invitePost({ op: "suggestion.decline", id }); },
};
