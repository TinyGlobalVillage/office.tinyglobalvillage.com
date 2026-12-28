import StaffGate from "@/app/components/StaffGate";
import SystemAtlas from "@/app/dashboard/code-map/SystemAtlas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function SystemAtlasPage() {
  return <StaffGate about="The System Atlas connects shared parts, styles, consumers and source evidence."><SystemAtlas /></StaffGate>;
}
