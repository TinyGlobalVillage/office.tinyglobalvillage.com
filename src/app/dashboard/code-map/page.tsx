// code-map/page.tsx — SERVER component. Staff gate for the Code Map (the generated directory of
// every component, hook, page, API route, package, vocabulary term and script — see
// utils/scripts/code-map/README.md). Same test guards /api/code-map/* (requireStaff).
import { getBridgedMember } from "@/lib/member-auth/bridge";
import { isStaffRole } from "@/lib/api-staff";
import CodeMapClient from "./CodeMapClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function CodeMapPage() {
  const member = await getBridgedMember();
  if (!member || !isStaffRole(member.role)) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "2rem", textAlign: "center" }}>
        <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>Staff only</div>
        <div style={{ fontSize: "0.85rem", maxWidth: "28rem", opacity: 0.75 }}>
          The Code Map lists where every piece of TGV code lives. It&apos;s open to TGV staff only.
        </div>
      </div>
    );
  }
  return <CodeMapClient />;
}
