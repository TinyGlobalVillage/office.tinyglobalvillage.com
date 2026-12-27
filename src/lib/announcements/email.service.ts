// Announcement services for /api/announcements: the stack-update dedupe (one alert per version,
// ever) and the email that goes to the joint inbox with every new announcement. Moved out of the
// route verbatim (t359, split-rules R7).
import "server-only";
import nodemailer from "nodemailer";
import { staffNoticeRecipients } from "../email/staffNotice";
import {
  takeUnseenStackUpdates,
  type ProjectUpdates,
  type StackUpdateItem,
} from "@/lib/announcements-store";

const EMAIL_ACCENT = "#f7b700"; // colour-literal: mail clients cannot read CSS tokens; matches the older announcement emails

const CLASS_ORDER = { security: 0, major: 1, perf: 2, feature: 3 } as const;
const CLASS_WORD = { security: "SECURITY", major: "MAJOR", perf: "PERF", feature: "FEATURE" } as const;
const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function getTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST!,
    port: parseInt(process.env.SMTP_PORT ?? "465", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
  });
}

/** What the email reads off a posted announcement. */
export type AnnouncementEmail = {
  type: string;
  title: string;
  data: { projects?: ProjectUpdates[]; items?: StackUpdateItem[] };
};

/** The not-yet-announced stack updates among `raw`, security first, then by name. */
export function freshStackUpdates(raw: StackUpdateItem[]): StackUpdateItem[] {
  return takeUnseenStackUpdates(raw)
    .sort((a, b) => (CLASS_ORDER[a.class] ?? 9) - (CLASS_ORDER[b.class] ?? 9) || a.name.localeCompare(b.name));
}

/** Email a new announcement to the joint inbox (no recipients → nothing sent). Send errors are logged. */
export async function emailAnnouncement(body: AnnouncementEmail): Promise<void> {
  // The joint inbox only, never each staff member's own address.
  const to = staffNoticeRecipients();

  if (to.length > 0) {
    const officeUrl = process.env.AUTH_URL ?? "https://office.tinyglobalvillage.com";
    let text: string;
    let html: string;

    if (body.type === "dep-update") {
      const projectLines = (body.data.projects as ProjectUpdates[])
        .map(
          (p) =>
            `${p.name}:\n` +
            p.updates
              .map((u) => `  • ${u.package}: ${u.current} → ${u.latest} [${u.type.toUpperCase()}]`)
              .join("\n")
        )
        .join("\n\n");

      text = `${body.title}\n\n${projectLines}\n\nView in TGV Office: ${officeUrl}/dashboard`;
      html = `
<h2 style="font-family:sans-serif;color:#f7b700;">${body.title}</h2>
${(body.data.projects as ProjectUpdates[])
  .map(
    (p) => `
  <h3 style="font-family:monospace;color:#00bfff;margin-bottom:4px;">${p.name}</h3>
  <ul style="font-family:monospace;font-size:13px;">
    ${p.updates
      .map(
        (u) =>
          `<li><b>${u.package}</b>: ${u.current} → <span style="color:${u.type === "major" ? "#ff4ecb" : "#4ade80"}">${u.latest}</span> [${u.type.toUpperCase()}]</li>`
      )
      .join("")}
  </ul>`
  )
  .join("")}
<p style="font-family:sans-serif;margin-top:20px;">
  <a href="${officeUrl}/dashboard" style="color:${EMAIL_ACCENT};">Open TGV Office →</a>
</p>`;
    } else if (body.type === "stack-update") {
      const items = body.data.items as StackUpdateItem[];
      text = `${body.title}\n\n${items
        .map((u) => `  • [${CLASS_WORD[u.class]}] ${u.name}: ${u.current} → ${u.latest} — ${u.why}`)
        .join("\n")}\n\nNothing is upgraded automatically.\nView in TGV Office: ${officeUrl}/dashboard`;
      html = `
<h2 style="font-family:sans-serif;color:${EMAIL_ACCENT};">${esc(body.title)}</h2>
<ul style="font-family:monospace;font-size:13px;">
${items
  .map(
    (u) =>
      `<li><b>[${CLASS_WORD[u.class]}] ${esc(u.name)}</b>: ${esc(u.current)} → ${esc(u.latest)} — ${esc(u.why)}${u.url ? ` <a href="${esc(u.url)}">notes</a>` : ""}</li>`
  )
  .join("")}
</ul>
<p style="font-family:sans-serif;">Nothing is upgraded automatically.</p>
<p style="font-family:sans-serif;margin-top:20px;">
  <a href="${officeUrl}/dashboard" style="color:${EMAIL_ACCENT};">Open TGV Office →</a>
</p>`;
    } else {
      // Generic fallback used by recordings-storage and any future types.
      // Title carries the message; body just links to the dashboard.
      text = `${body.title}\n\nView in TGV Office: ${officeUrl}/dashboard`;
      html = `
<h2 style="font-family:sans-serif;color:#f7b700;">${body.title}</h2>
<p style="font-family:sans-serif;margin-top:20px;">
  <a href="${officeUrl}/dashboard" style="color:${EMAIL_ACCENT};">Open TGV Office →</a>
</p>`;
    }

    await getTransport()
      .sendMail({
        from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
        to,
        subject: body.title,
        text,
        html,
      })
      .catch(console.error);
  }
}
