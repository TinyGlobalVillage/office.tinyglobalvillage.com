"use client";

// MemberBillingModal — Office → Villagers → Billing. Every invoice TGV has issued to one villager,
// what's still outstanding, and what their wallet could cover it with.
//
// The list itself is @tgv/module-component-library's BillingPanel — the SAME component the villager
// sees in their own Wallet → Billing. That's the point: when an operator and a member are on the
// phone about an invoice, they should be looking at one rendering of one answer, not at two
// surfaces built a month apart that round differently.
//
// READ ONLY, structurally. The panel takes `readOnly`, the Office proxy has no pay endpoint to
// call, and tgv.com's pay route accepts no internal-secret caller. Settling an invoice spends the
// villager's tokens; that's theirs to do.
//
// Opens two ways: as its own tile (search for the villager first), or pre-scoped from the member
// lookup's Billing card, which already knows who it's about.

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import BillingPanel from "@tgv/module-component-library/components/billing/BillingPanel";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { Search, SearchInput, Results, Result, Who, Change, Hint } from "./MemberBillingModal.styles";

type Member = { id: string; email: string; name: string | null; role: string | null };

const labelOf = (m: Member) => m.name?.trim() || m.email;

export default function MemberBillingModal({
  member: fixed = null,
  onClose,
}: {
  /** Pre-scoped from the member lookup. Omit → the modal searches first. */
  member?: Member | null;
  onClose: () => void;
}) {
  useEscapeToClose({ open: true, onClose });

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Member[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Member | null>(fixed);

  // Debounced member search (same contract as MemberWalletModal).
  useEffect(() => {
    if (fixed) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/admin/villagers/members?q=${encodeURIComponent(q)}`, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        const d = (await res.json().catch(() => ({}))) as { members?: Member[] };
        setResults(Array.isArray(d.members) ? d.members : []);
      } catch {
        /* aborted or offline — leave the last results up rather than blanking the list */
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [query, fixed]);

  const pick = useCallback((m: Member) => {
    setSelected(m);
    setResults([]);
    setQuery("");
  }, []);

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle>Billing{selected ? ` — ${labelOf(selected)}` : ""}</ModalTitle>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          {!fixed && (
            <Search>
              <SearchInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a villager by name or email…"
                aria-label="Search villagers"
              />
              {searching && <Hint>Searching…</Hint>}
              {results.length > 0 && (
                <Results>
                  {results.map((m) => (
                    <Result key={m.id} type="button" onClick={() => pick(m)}>
                      <strong>{labelOf(m)}</strong>
                      <span>{m.email}</span>
                    </Result>
                  ))}
                </Results>
              )}
            </Search>
          )}

          {selected ? (
            <>
              <Who>
                <strong>{labelOf(selected)}</strong>
                <span>{selected.email}</span>
                {!fixed && (
                  <Change type="button" onClick={() => setSelected(null)}>
                    Change
                  </Change>
                )}
              </Who>
              <BillingPanel
                apiBase="/api/admin/villagers/member-invoices"
                memberId={selected.id}
                readOnly
                bare
              />
              <Hint>
                Read-only. Settling an invoice spends the villager&apos;s own tokens, so it happens
                from their wallet, not from here.
              </Hint>
            </>
          ) : (
            <Hint>Search for a villager to see everything TGV has billed them.</Hint>
          )}
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
