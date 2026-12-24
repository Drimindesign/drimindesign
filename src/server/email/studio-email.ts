import "server-only";
import nodemailer from "nodemailer";
import { z } from "zod";

/*
 * Emails every inquiry and booking to the inbox, with Nodemailer through the Gmail account
 * itself (an app password). Works in the Cloudflare Worker because nodejs_compat provides TCP
 * sockets. docs/form-email-setup.md explains where the two secrets live.
 */

/** Where submissions arrive. */
export const STUDIO_INBOX = "drimindesign@gmail.com";
/** Gmail with TLS from the first byte: Workers can't be relied on to upgrade a socket (port 587). */
const SMTP = { host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 } as const;

const credentials = z.object({ SMTP_USER: z.email(), SMTP_PASS: z.string().min(1) });

export interface StudioEmail {
  subject: string;
  /** Plain-text body: one "Label: value" line per field. */
  lines: readonly (readonly [string, string])[];
  /** The visitor, so "Reply" in the inbox answers them directly. */
  replyTo: { email: string; name: string };
}

/** Throws if the email couldn't be sent, so the form can tell the visitor to try again. */
export async function sendStudioEmail({ subject, lines, replyTo }: StudioEmail): Promise<void> {
  const text = `${lines.map(([label, value]) => `${label}: ${value || "-"}`).join("\n")}\n\nReply to this email to answer ${replyTo.name} directly.\n`;
  const parsed = credentials.safeParse(process.env);
  if (!parsed.success) throw new Error("SMTP_USER or SMTP_PASS is missing");
  const { SMTP_USER: user, SMTP_PASS: pass } = parsed.data;
  // One connection per email: a Worker can't share a socket between requests.
  const transport = nodemailer.createTransport({ ...SMTP, auth: { user, pass } });
  try {
    await transport.sendMail({
      from: { name: "Drimindesign website", address: user },
      to: STUDIO_INBOX,
      replyTo: { name: replyTo.name, address: replyTo.email },
      subject,
      text,
    });
  } catch (error) {
    // The visitor only sees a friendly message; the reason belongs in the Worker's logs.
    console.error("Form email failed:", error instanceof Error ? error.message : "unknown error");
    throw error;
  } finally {
    transport.close();
  }
}
