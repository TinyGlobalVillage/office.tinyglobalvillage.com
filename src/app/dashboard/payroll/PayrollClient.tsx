"use client";

// PayrollClient — office chrome around the canonical @tgv/module-payroll desk.
// Gold accent (money surface); the desk itself is host-agnostic and reads
// --payroll-accent from this wrapper.

import { colors } from "../../theme";
import TopNav from "../../components/TopNav";
import { CashIcon } from "../../components/icons";
import { PayrollDesk } from "@tgv/module-payroll";
import { PageMain, HeaderRow, PageTitle, PageSubtitle } from "./PayrollClient.styles";

export default function PayrollClient() {
  return (
    <>
      <TopNav />
      <PageMain>
        <HeaderRow>
          <CashIcon size={26} style={{ color: colors.gold }} />
          <PageTitle>Payroll</PageTitle>
        </HeaderRow>
        <PageSubtitle>
          Staff time ledgers, audited adjustments, revision requests, and rates. Edits here are
          visible to staff in their Hours Ledger on next refresh — every change writes the audit
          trail.
        </PageSubtitle>
        <PayrollDesk apiBase="/api/payroll" />
      </PageMain>
    </>
  );
}
