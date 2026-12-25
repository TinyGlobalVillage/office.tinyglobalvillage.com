// governance/page.tsx — the governance room: the one doc every agent follows, the Log, and the lanes' controls
// (utils/scripts/governance/README.md). Staff read it, admins decide.
import StaffGate from "@/app/components/StaffGate";
import GovernanceClient from "./GovernanceClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function GovernancePage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const { view } = await searchParams; // read here, so the first paint already shows the linked tab
  return <StaffGate about="Governance holds the rules every lane works by."><GovernanceClient start={typeof view === "string" ? view : null} /></StaffGate>;
}
