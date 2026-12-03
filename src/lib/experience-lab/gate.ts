// One gate for every Experience Lab route: Office staff today. When villagers
// are let in, this and resolveOwner() are the two places that change.
import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { resolveOwner, type LabOwner } from "./owner";

export type LabCaller = { owner: LabOwner; username: string };

export async function requireLab(req: NextRequest): Promise<LabCaller | NextResponse> {
  const staff = await requireStaff(req);
  if (staff instanceof NextResponse) return staff;
  return { owner: resolveOwner({ username: staff.username }), username: staff.username };
}

export const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
