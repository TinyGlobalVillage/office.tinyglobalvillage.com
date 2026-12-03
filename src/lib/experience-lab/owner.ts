// Who a piece of Experience Lab work belongs to. Nothing here names an org or
// an account: Office staff share one workspace today; a villager later owns
// ("member", <member id>) or ("site", <domain>) and this is the one function
// that changes.
import "server-only";
import type { AuthToken } from "@/lib/api-auth";

export type LabOwner = { kind: "office" | "member" | "site"; id: string };

export function resolveOwner(_auth: AuthToken): LabOwner {
  return { kind: "office", id: process.env.EXPERIENCE_LAB_WORKSPACE || "staff" };
}
