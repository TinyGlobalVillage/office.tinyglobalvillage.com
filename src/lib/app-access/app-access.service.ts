// TGV desktop app staff access (plan tgv-desktop-app.md P3; tables tgv.com 0254) — the caller's
// village rights + every read and write behind /api/app-access: staff levels, level assignments and
// village owners. Moved out of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";
import { officeMemberAuth } from "@/lib/member-auth/config";
import { allBackendRoots, clipRoots } from "@tgv/module-auth/auth/member-auth/appAccess";

type Rows<T> = { rows: T[] };
const rows = async <T,>(q: ReturnType<typeof sql>) => ((await db.execute(q)) as unknown as Rows<T>).rows;

/** The signed-in caller's rights on `village`: null = not signed in, "forbidden" = not theirs. */
export async function appAccessCaller(village: string) {
  const s = await officeMemberAuth.getActiveSession();
  if (!s || !s.twoFactorVerified || s.viaApp) return null;
  const superadmin = s.user.role === "superadmin";
  const [own] = await rows<{ backend_roots: string[] }>(sql`
    SELECT backend_roots FROM app_village_owners WHERE village_id = ${village} AND member_id = ${s.userId}`);
  if (!superadmin && !own) return "forbidden" as const;
  const ceiling = superadmin
    ? village === "hq"
      ? allBackendRoots()
      : clipRoots(
          (await rows<{ backend_roots: string[] }>(sql`SELECT backend_roots FROM app_village_owners WHERE village_id = ${village}`))
            .flatMap((r) => r.backend_roots),
          allBackendRoots(),
        )
    : clipRoots(own!.backend_roots, allBackendRoots());
  return { id: s.userId, email: s.user.email, superadmin, ceiling };
}

/** The village's levels, level members and owners. */
export async function listVillageAccess(village: string) {
  const levels = await rows(sql`
    SELECT id, name, modes, backend_roots, backend_writable, backend_terminal, backend_git, updated_at
    FROM app_staff_levels WHERE village_id = ${village} ORDER BY name`);
  const members = await rows(sql`
    SELECT m.member_id, m.level_id, u.email, u.name, u.role
    FROM app_staff_level_members m JOIN members u ON u.id = m.member_id
    WHERE m.village_id = ${village} ORDER BY lower(u.email)`);
  const owners = await rows(sql`
    SELECT o.member_id, o.backend_roots, u.email, u.name
    FROM app_village_owners o JOIN members u ON u.id = o.member_id
    WHERE o.village_id = ${village} ORDER BY lower(u.email)`);
  return { levels, members, owners };
}

/** The live member id for an email, if any. */
export const memberByEmail = async (email: unknown) =>
  (await rows<{ id: string }>(sql`SELECT id FROM members WHERE lower(email) = ${String(email ?? "").trim().toLowerCase()} AND deleted_at IS NULL LIMIT 1`))[0]?.id;

/** Update (id given) or insert a staff level; the row is undefined when the id is not this village's. */
export async function saveStaffLevel(
  village: string,
  l: Record<string, unknown>,
  name: string,
  modes: string[],
  roots: string[],
  flags: { w: boolean; t: boolean; g: boolean },
  callerId: string,
) {
  const modesSql = sql`ARRAY[${sql.join(modes.map((m) => sql`${m}`), sql`, `)}]::text[]`;
  const rootsSql = roots.length ? sql`ARRAY[${sql.join(roots.map((r) => sql`${r}`), sql`, `)}]::text[]` : sql`'{}'::text[]`;
  const modesVal = modes.length ? modesSql : sql`'{}'::text[]`;
  const [row] = l.id
    ? await rows<{ id: string }>(sql`
        UPDATE app_staff_levels SET name = ${name}, modes = ${modesVal}, backend_roots = ${rootsSql},
          backend_writable = ${flags.w}, backend_terminal = ${flags.t}, backend_git = ${flags.g},
          updated_by = ${callerId}, updated_at = now()
        WHERE id = ${String(l.id)} AND village_id = ${village} RETURNING id`)
    : await rows<{ id: string }>(sql`
        INSERT INTO app_staff_levels (village_id, name, modes, backend_roots, backend_writable, backend_terminal, backend_git, updated_by)
        VALUES (${village}, ${name}, ${modesVal}, ${rootsSql}, ${flags.w}, ${flags.t}, ${flags.g}, ${callerId}) RETURNING id`);
  return row;
}

/** Delete a staff level; the row is undefined when nothing was deleted. */
export async function deleteStaffLevel(village: string, id: string) {
  const [row] = await rows<{ id: string }>(sql`
    DELETE FROM app_staff_levels WHERE id = ${id} AND village_id = ${village} RETURNING id`);
  return row;
}

/** The level when it belongs to this village. */
export async function findStaffLevel(village: string, levelId: string) {
  const [lv] = await rows<{ id: string }>(sql`SELECT id FROM app_staff_levels WHERE id = ${levelId} AND village_id = ${village}`);
  return lv;
}

/** Put a member on a level (upsert). */
export async function assignStaffLevel(village: string, memberId: string, levelId: string, callerId: string) {
  await db.execute(sql`
    INSERT INTO app_staff_level_members (village_id, member_id, level_id, assigned_by)
    VALUES (${village}, ${memberId}, ${levelId}, ${callerId})
    ON CONFLICT (village_id, member_id) DO UPDATE SET level_id = EXCLUDED.level_id, assigned_by = EXCLUDED.assigned_by, assigned_at = now()`);
}

/** Take a member off whatever level they hold in this village. */
export async function unassignStaffLevel(village: string, memberId: string) {
  await db.execute(sql`DELETE FROM app_staff_level_members WHERE village_id = ${village} AND member_id = ${memberId}`);
}

/** Remove a village owner. */
export async function removeVillageOwner(village: string, memberId: string) {
  await db.execute(sql`DELETE FROM app_village_owners WHERE village_id = ${village} AND member_id = ${memberId}`);
}

/** Upsert a village owner with their Backend roots (clipped to every root). */
export async function saveVillageOwner(village: string, memberId: string, backendRoots: unknown) {
  const roots = clipRoots((Array.isArray(backendRoots) ? backendRoots : []).map(String), allBackendRoots());
  const rootsSql = roots.length ? sql`ARRAY[${sql.join(roots.map((r) => sql`${r}`), sql`, `)}]::text[]` : sql`'{}'::text[]`;
  await db.execute(sql`
    INSERT INTO app_village_owners (village_id, member_id, backend_roots) VALUES (${village}, ${memberId}, ${rootsSql})
    ON CONFLICT (village_id, member_id) DO UPDATE SET backend_roots = EXCLUDED.backend_roots`);
}
