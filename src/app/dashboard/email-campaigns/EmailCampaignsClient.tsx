"use client";

// EmailCampaignsClient — office chrome around the canonical @tgv/module-email-campaigns
// editor. System scope (TGV-wide templates); the member Support tab mounts the SAME panel
// against its own tenant-scoped API.

import TopNav from "../../components/TopNav";
import SystemEmailCampaigns from "./SystemEmailCampaigns";
import { PageMain, HeaderRow, PageTitle, PageSubtitle } from "./EmailCampaignsClient.styles";

export default function EmailCampaignsClient() {
  return (
    <>
      <TopNav />
      <PageMain>
        <HeaderRow>
          <PageTitle>Email Campaigns</PageTitle>
        </HeaderRow>
        <PageSubtitle>
          The TGV-wide outbound-email templates — pick a category, edit the branded email, preview
          it live, and send yourself a test. Unedited templates fall back to the code builder. Members
          edit their own site&apos;s copies from their dashboard Support tab.
        </PageSubtitle>
        {/* One mount definition, shared with the Modules-grid chrome — see
            SystemEmailCampaigns for why. */}
        <SystemEmailCampaigns />
      </PageMain>
    </>
  );
}
