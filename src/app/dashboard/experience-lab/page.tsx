// experience-lab/page.tsx — SERVER component. Staff gate for the Experience Lab (the Office module
// of the Experience Design Framework, plan P1–P6). Same test guards /api/experience-lab/*
// (requireLab → requireStaff). Staff only for now; built so villagers can be let in later.
import { getBridgedMember } from "@/lib/member-auth/bridge";
import { isStaffRole } from "@/lib/api-staff";
import ExperienceLabClient from "@/app/components/experience-lab/ExperienceLabClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ExperienceLabPage() {
  const member = await getBridgedMember();
  if (!member || !isStaffRole(member.role)) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "2rem", textAlign: "center" }}>
        <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>Staff only</div>
        <div style={{ fontSize: "0.85rem", maxWidth: "28rem", opacity: 0.75 }}>
          The Experience Lab is where TGV staff plan and test a site&apos;s creative direction. It&apos;s open to TGV staff only.
        </div>
      </div>
    );
  }
  return <ExperienceLabClient />;
}
