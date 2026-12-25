// StaffGate — SERVER component. Draws a staff page's content, or says it is staff only. The page's API routes hold the
// same test (requireStaff); this one only decides what is drawn.
import type { ReactNode } from "react";
import { isStaffRole } from "@/lib/api-staff";
import { getBridgedMember } from "@/lib/member-auth/bridge";

export default async function StaffGate({ about, children }: { about: string; children: ReactNode }) {
  const member = await getBridgedMember();
  if (member && isStaffRole(member.role)) return <>{children}</>;
  return (
    <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "2rem", textAlign: "center" }}>
      <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>Staff only</div>
      <div style={{ fontSize: "0.85rem", maxWidth: "28rem", opacity: 0.75 }}>{about} It&apos;s open to TGV staff only.</div>
    </div>
  );
}
