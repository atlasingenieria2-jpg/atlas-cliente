// The ONLY place that calls resend.emails.send (skill resend-email). Every email goes through here.
import "server-only";
import type { ReactElement } from "react";
import { render } from "react-email";
import { site } from "@/content/site";
import { env } from "@/data/env/server";
import { reportError } from "@/lib/reportError";
import { resend } from "./resend";

/** An image embedded in the email, referenced from the HTML as `cid:<contentId>` */
export type InlineImage = { contentId: string; filename: string; contentType: string; base64: string };

type SendEmailParams = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  // Where replies go. Defaults to the Atlas inbox so anyone can answer.
  // Contact form: pass the visitor's email so Atlas replies to them directly.
  replyTo?: string;
  // Same key within Resend's idempotency window (24 h) => the email is sent only once.
  // Protects against double submits. Format: "<event>/<id>", at most 256 characters.
  idempotencyKey?: string;
  inlineImages?: InlineImage[];
};

export type SendEmailResult = { error: false; message: string; id: string } | { error: true; message: string };

const FAILED = "No se pudo enviar el correo";

// Plain-text part: a mailto:/tel: link already shows its address as text, so the href would
// only repeat it ("a@b.co mailto:a@b.co")
const PLAIN_TEXT = {
  plainText: true,
  htmlToTextOptions: {
    // html-to-text needs the format of every custom selector, or render throws
    selectors: ['a[href^="mailto:"]', 'a[href^="tel:"]'].map(selector => ({
      selector,
      format: "anchor",
      options: { ignoreHref: true },
    })),
  },
} as const;

// Never throws: returns { error, message } like the rest of the project.
export async function sendEmail({
  to,
  subject,
  react,
  replyTo,
  idempotencyKey,
  inlineImages,
}: SendEmailParams): Promise<SendEmailResult> {
  // Allowed outside Vercel Production (env.CONTACT_TO_EMAIL and friends are optional there)
  if (!resend || !env.RESEND_FROM_EMAIL) {
    reportError("Resend is not configured: set RESEND_API_KEY and RESEND_FROM_EMAIL", { idempotencyKey });
    return { error: true, message: FAILED };
  }

  try {
    // Rendered here, not with Resend's `react` option: that one needs
    // @react-email/render as a direct dependency, which pnpm doesn't hoist.
    const [html, text] = await Promise.all([render(react), render(react, PLAIN_TEXT)]);

    // IMPORTANT: resend.emails.send does NOT throw on API errors (unverified
    // domain, invalid address, rate limit...). It returns { data, error }.
    // A try/catch alone never sees those failures.
    const { data, error } = await resend.emails.send(
      {
        from: env.RESEND_FROM_EMAIL,
        to,
        subject,
        html,
        text,
        replyTo: replyTo ?? site.email,
        // With a contentId Resend sends the attachment inline (Content-Disposition: inline)
        attachments: inlineImages?.map(({ contentId, filename, contentType, base64 }) => ({
          content: base64,
          filename,
          contentType,
          contentId,
        })),
      },
      idempotencyKey ? { idempotencyKey } : undefined,
    );

    if (error || !data) {
      // Only controlled fields: the error text and the subject may carry personal data
      reportError("Resend rejected email", { idempotencyKey, name: error?.name, statusCode: error?.statusCode });
      return { error: true, message: FAILED };
    }

    return { error: false, message: "Correo enviado", id: data.id };
  } catch (error) {
    // Network failures or template rendering errors
    reportError("Failed to send email", { idempotencyKey }, error);
    return { error: true, message: FAILED };
  }
}
