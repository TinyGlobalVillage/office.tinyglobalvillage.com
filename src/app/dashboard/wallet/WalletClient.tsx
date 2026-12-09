"use client";

// WalletClient — office chrome around the canonical @tgv/module-wallet panel, pointed at
// Office's /api/wallet proxy. That proxy forwards to HQ acting as THE BUSINESS member, so
// this is the TGV company wallet (not a staffer's personal one) — same panel, same gates.
//
// hqContext is deliberately OFF: that flag appends ?ctx=hq, which HQ resolves behind the
// `hq.wallet` capability on a BROWSER session. Office authenticates server-to-server, so the
// business is named by the proxy instead (see src/lib/wallet-bridge.ts).
//
// showReferral is off too — a referral code is a person's, not the company's.

import { colors } from "../../theme";
import TopNav from "../../components/TopNav";
import { CashIcon } from "../../components/icons";
import { WalletPanel } from "@tgv/module-wallet/WalletPanel";
import { PageMain, HeaderRow, PageTitle, PageSubtitle } from "./WalletClient.styles";

export default function WalletClient() {
  return (
    <>
      <TopNav />
      <PageMain>
        <HeaderRow>
          <CashIcon size={26} style={{ color: colors.gold }} />
          <PageTitle>Wallet</PageTitle>
        </HeaderRow>
        <PageSubtitle>
          The TGV business wallet — the same three buckets (Cash, Available, Retainer) you see on
          HQ. Balances and money movement run on tinyglobalvillage.com, which owns the ledger;
          Office just shows it and asks.
        </PageSubtitle>
        <WalletPanel apiBase="/api/wallet" showReferral={false} />
      </PageMain>
    </>
  );
}
