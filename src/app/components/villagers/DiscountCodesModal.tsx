"use client";
// DiscountCodesModal — Villagers → Codes (Gio 2026-11-01: "Discount Codes on Office>Villagers,
// which should be re-labeled Codes, and a pillbar"). Three pills over TGV's own codes, the same
// rows HQ's Store Front → Codes shows: Discount | Referral | Invite.
//
// Discount: operator management of the TGV-wide (platform) discount codes the signup
// wizard reads. Wraps the SHARED @tgv/module-component-library PlatformDiscountCodesPanel (the same
// UI the HQ dashboard mounts) with an Office adapter that proxies to HQ over the internal-secret
// seam (Office holds no Stripe keys — see promo-proxy.ts). Same codes, either place.
import { useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import { PlatformReferralCodesPanel } from "@tgv/module-component-library/components/discounts/PlatformReferralCodesPanel";
import { InviteCodesPanel } from "@tgv/module-storefront/components/StorefrontContainer";
import { PlatformDiscountCodesPanel } from "@tgv/module-component-library/components/discounts/PlatformDiscountCodesPanel";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { inviteAdapter, officeAdapter, referralAdapter } from "./discountCodesAdapters";
import FreeMonthLine from "./DiscountCodesModal/FreeMonthLine";

type View = "discount" | "referral" | "invite";

export default function DiscountCodesModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [view, setView] = useState<View>("discount");
  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle>Codes</ModalTitle>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <PillBar
            ariaLabel="Codes"
            active={view}
            onChange={(k) => setView(k as View)}
            segments={[
              { key: "discount", label: "Discount" },
              { key: "referral", label: "Referral" },
              { key: "invite", label: "Invite" },
            ]}
          />
          <div style={{ marginTop: 14 }}>
            {view === "invite" ? (
              <>
                <FreeMonthLine />
                <InviteCodesPanel adapter={inviteAdapter} />
              </>
            ) : view === "referral" ? (
              <PlatformReferralCodesPanel adapter={referralAdapter} />
            ) : (
              <PlatformDiscountCodesPanel adapter={officeAdapter} />
            )}
          </div>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
