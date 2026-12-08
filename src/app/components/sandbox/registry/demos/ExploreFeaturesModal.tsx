"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import ExploreFeaturesModal, { type ExploreFeatureDef } from "@tgv/module-component-library/components/tgv-v5/ExploreFeaturesModal";
import { ClientDashboardIcon, WebsiteBuilderIcon, BookingsIcon } from "@tgv/module-component-library/components/tgv-v5";
import { DemoOpenBtn } from "./ExploreFeaturesModal.styles";

const PasskeyLoginModalDyn = dynamic(
  () => import("@tgv/module-component-library/components/modals/PasskeyLoginModal"),
  { ssr: false }
);

// ── ExploreFeaturesModal demo (click-to-open) ───────────────────────────────
const EFM_DEMO_FEATURES: ExploreFeatureDef[] = [
  { key: "dashboard", title: "Dashboard", blurb: "Your whole business in one place — the full demo dashboard.", href: "https://demo.tinyglobalvillage.com", icon: <ClientDashboardIcon size={22} color="currentColor" /> },
  { key: "website-builder", title: "Website Builder", blurb: "Design your site with the visual page editor.", href: "https://demo.tinyglobalvillage.com/en/dashboard?tab=editor", icon: <WebsiteBuilderIcon size={22} color="currentColor" /> },
  { key: "bookings", title: "Bookings", blurb: "Appointments, availability, and scheduling.", href: "https://demo.tinyglobalvillage.com/en/dashboard?tab=booking", icon: <BookingsIcon size={22} color="currentColor" /> },
];

export function ExploreFeaturesModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <DemoOpenBtn type="button" onClick={() => setOpen(true)}>
        Open Explore Features modal
      </DemoOpenBtn>
      {open && (
        <ExploreFeaturesModal
          features={EFM_DEMO_FEATURES}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function PasskeyLoginModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12, placeItems: "start" }}>
      <DemoOpenBtn type="button" onClick={() => setOpen(true)}>
        Open passkey login
      </DemoOpenBtn>
      <PasskeyLoginModalDyn
        open={open}
        onClose={() => setOpen(false)}
        onPasskey={async () => {
          await new Promise((r) => setTimeout(r, 900));
          throw new Error("Demo: passkey prompts are disabled in the sandbox.");
        }}
        onRecovery={async () => {
          await new Promise((r) => setTimeout(r, 700));
          throw new Error("demo");
        }}
      />
    </div>
  );
}
