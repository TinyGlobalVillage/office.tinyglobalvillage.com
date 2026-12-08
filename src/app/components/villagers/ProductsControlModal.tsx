"use client";
// ProductsControlModal — operator management of the signup wizard's PRICING: its subscription PLANS
// (platform_products) and ADD-ONS (platform_addons). Wraps the SHARED
// @tgv/module-component-library PlatformProductsPanel (the same UI the HQ dashboard's folded
// Products tile mounts) with an Office adapter that proxies to HQ over the internal-secret seam
// (Office holds no Stripe keys — see products-proxy.ts). HQ is money-first: it mints the Stripe
// Product+Price before any DB write and compensates on failure. Same rows, either place.
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { PlatformProductsPanel } from "@tgv/module-component-library/components/products/PlatformProductsPanel";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { officeAdapter } from "./productsAdapter";

export default function ProductsControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle>Wizard Pricing — Plans &amp; Add-ons</ModalTitle>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <PlatformProductsPanel adapter={officeAdapter} />
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
