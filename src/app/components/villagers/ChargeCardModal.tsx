"use client";

// ChargeCardModal — operator confirm dialog for an ad-hoc PLATFORM charge of a member's saved card.
// Opens only for a CONSENTED card (the parent disables the button otherwise). Collects the amount +
// an optional description, then POSTs to /api/admin/villagers/charge-card (which proxies to tgv.com's
// platform off-session charge). LIVE money: the charge fires immediately and cannot be undone here.
//
// Idempotent: a single nonce per attempt (regenerated after a decline so the operator can retry).
// In-flight the button is disabled so a double-click can't double-charge. No auto-retry.

import { useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
  CloseBtn,
} from "@/app/styled";
import { CardLine, Tag, Who, Field, Label, AmountWrap, Prefix, AmountInput, TextInput, Hint, ErrBox, Warn, DoneBox, Footer, GhostBtn, ChargeBtn } from "./ChargeCardModal.styles";

const MAX_AMOUNT_CENTS = 100_000; // $1,000 — mirrors the server ceiling (server is authoritative).

type Card = {
  id: string;
  brand: string | null;
  last4: string | null;
  isDefault: boolean;
  chargeAuthorizedAt: string | null;
};

type Props = {
  memberId: string;
  memberName: string;
  card: Card;
  onClose: () => void;
  onCharged: () => void;
};

function newNonce(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `n-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  }
}

export default function ChargeCardModal({ memberId, memberName, card, onClose, onCharged }: Props) {
  useEscapeToClose({ open: true, onClose });

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [nonce, setNonce] = useState(newNonce);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ amountCents: number } | null>(null);

  const cents = (() => {
    const n = Number(amount);
    if (!Number.isFinite(n)) return NaN;
    return Math.round(n * 100);
  })();
  const amountValid = Number.isInteger(cents) && cents > 0 && cents <= MAX_AMOUNT_CENTS;

  const submit = async () => {
    if (!amountValid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/villagers/charge-card?env=live", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          memberId,
          paymentMethodId: card.id,
          amountCents: cents,
          description: description.trim() || undefined,
          nonce,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setDone({ amountCents: cents });
        // Let the operator see the success, then refresh + close.
        setTimeout(() => onCharged(), 1100);
        return;
      }
      // Decline / failure — surface the reason, regenerate the nonce so a retry is a fresh attempt.
      const reason =
        d.message ||
        (d.error === "not_authorized"
          ? "This card is no longer authorized for charges."
          : d.error === "charge_declined"
            ? "The card was declined."
            : d.error || `Charge failed (HTTP ${res.status}).`);
      setError(reason);
      setNonce(newNonce());
      setSubmitting(false);
    } catch {
      setError("Couldn't reach the charge service. Try again.");
      setNonce(newNonce());
      setSubmitting(false);
    }
  };

  const brandLabel = `${card.brand ?? "Card"} ···· ${card.last4 ?? "****"}`;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer
        $accent="gold"
        $maxWidth="30rem"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="charge-card-title"
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle id="charge-card-title" $color={colors.gold ?? "#ffce6d"}>
              Charge saved card
            </ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose} aria-label="Close">×</CloseBtn>
        </ModalHeader>
        <ModalBody>
          {done ? (
            <DoneBox>
              Charged ${(done.amountCents / 100).toFixed(2)} to {brandLabel}.
            </DoneBox>
          ) : (
            <>
              <CardLine>
                <strong>{brandLabel}</strong>
                {card.isDefault && <Tag>DEFAULT</Tag>}
                <Tag $ok>AUTHORIZED</Tag>
              </CardLine>
              <Who>
                {memberName} · authorized{" "}
                {card.chargeAuthorizedAt
                  ? new Date(card.chargeAuthorizedAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : ""}
              </Who>

              <Field>
                <Label htmlFor="charge-amount">Amount (USD)</Label>
                <AmountWrap>
                  <Prefix>$</Prefix>
                  <AmountInput
                    id="charge-amount"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max={(MAX_AMOUNT_CENTS / 100).toString()}
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    autoFocus
                  />
                </AmountWrap>
                <Hint>Max ${(MAX_AMOUNT_CENTS / 100).toFixed(0)} per charge.</Hint>
              </Field>

              <Field>
                <Label htmlFor="charge-desc">Description (optional)</Label>
                <TextInput
                  id="charge-desc"
                  type="text"
                  maxLength={200}
                  placeholder="e.g. Custom work — June"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>

              {error && <ErrBox>{error}</ErrBox>}

              <Warn>
                This charges the member’s card immediately on the platform account, using their stored
                authorization. It cannot be undone here.
              </Warn>

              <Footer>
                <GhostBtn onClick={onClose} disabled={submitting}>
                  Cancel
                </GhostBtn>
                <ChargeBtn onClick={submit} disabled={!amountValid || submitting}>
                  {submitting
                    ? "Charging…"
                    : amountValid
                      ? `Charge $${(cents / 100).toFixed(2)}`
                      : "Charge"}
                </ChargeBtn>
              </Footer>
            </>
          )}
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
