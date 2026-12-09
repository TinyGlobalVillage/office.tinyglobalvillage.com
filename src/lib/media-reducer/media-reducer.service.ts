// Media Reducer — tenant CDN storage for reduced media: the tenant picker list
// (/api/media-reducer/tenants), the upload's tenant lookup, bucket usage walk and file write
// (/api/media-reducer/upload). Buckets live under /srv/refusion-core/cdn/{tenantDomain}/ — the same
// layout the Storage page + nginx /media alias serve. Moved out of the routes verbatim
// (t359, split-rules R7).
import "server-only";
import { writeFile, mkdir } from "fs/promises";
import { existsSync, readdirSync, statSync } from "fs";
import path from "path";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

/** Up to 200 tenants for the picker, with the domain that names their CDN bucket. */
export async function listReducerTenants() {
  const res = await db.execute(sql`
    select id,
           domain,
           coalesce(client_name, domain, 'Tenant') as label
      from villager_sites
     order by coalesce(client_name, domain) asc
     limit 200`);
  return res.rows;
}

export type ReducerTenant = { id: string; domain: string | null; label: string; storage_gb: number | null };

/** The tenant a reduced file is going to, or undefined when the site id is unknown. */
export async function getReducerTenant(siteId: string): Promise<ReducerTenant | undefined> {
  const res = await db.execute(sql`
    select id, domain, coalesce(client_name, domain) as label, storage_gb
      from villager_sites where id = ${siteId} limit 1`);
  const tenant = res.rows[0] as
    | ReducerTenant
    | undefined;
  return tenant;
}

/** Recursive size of a tenant bucket dir (0 when it doesn't exist yet). */
export function dirBytes(dir: string): number {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirBytes(p);
    else if (entry.isFile()) total += statSync(p).size;
  }
  return total;
}

/** Write one file into a tenant bucket, creating the bucket dir if needed. */
export async function writeBucketFile(bucketDir: string, filename: string, buf: Buffer): Promise<void> {
  if (!existsSync(bucketDir)) await mkdir(bucketDir, { recursive: true });
  await writeFile(path.join(bucketDir, filename), buf);
}
