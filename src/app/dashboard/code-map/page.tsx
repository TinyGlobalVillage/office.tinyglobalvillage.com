// code-map/page.tsx — the Code Map (the generated directory of every component, hook, page, API route, package,
// vocabulary term and script — see utils/scripts/code-map/README.md). Staff only.
import StaffGate from "@/app/components/StaffGate";
import CodeMapClient from "./CodeMapClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function CodeMapPage() {
  return <StaffGate about="The Code Map lists where every piece of TGV code lives."><CodeMapClient /></StaffGate>;
}
