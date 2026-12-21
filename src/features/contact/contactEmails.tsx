// Which email the contact form sends, to whom and with what subject (skill resend-email).
// The email IS the record of the message (D2, no database): the action awaits it.
import "server-only";
import { env } from "@/data/env/server";
import { EMAIL_LOGO_PNG_BASE64 } from "@/features/emails/logoPng";
import { ContactMessageAdmin } from "@/features/emails/templates/ContactMessageAdmin";
import { reportError } from "@/lib/reportError";
import { hashIdentifier } from "@/services/redis/rateLimit";
import { type InlineImage, sendEmail, type SendEmailResult } from "@/services/resend/sendEmail";
import { contactProjectTypeLabels, type ContactValues } from "./schema";

// When the authorization was given (the moment the action runs), as read in Colombia
const CONSENT_TIME = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

// The logo goes inside the email (cid:), not linked from the site: Zoho, the client's inbox, and
// Outlook block external images by default and showed a broken image (2026-12-20). 11 KB more
const LOGO: InlineImage = {
  contentId: "atlas-logo",
  filename: "atlas-logo.png",
  contentType: "image/png",
  base64: EMAIL_LOGO_PNG_BASE64,
};

export async function sendContactMessageEmail(data: ContactValues): Promise<SendEmailResult> {
  // No fallback to site.email: a local test must never reach the client's inbox
  if (!env.CONTACT_TO_EMAIL) {
    reportError("Contact form: CONTACT_TO_EMAIL is not set");
    return { error: true, message: "No se pudo enviar el correo" };
  }

  const { name, company, email, phone, projectType, message } = data;
  const projectTypeLabel = contactProjectTypeLabels[projectType];

  // The same message twice within Resend's 24 h window (a double submit, a retry) is sent once.
  // Keyed hash: the key reaches Resend and the logs, and a plain hash of the content (with the
  // email) could be confirmed by guessing. Without the secret (locally) there's no key
  const content = JSON.stringify([name, company, email, phone, projectType, message]);
  const idempotencyKey = env.RATE_LIMIT_SECRET
    ? `contact/${hashIdentifier(content, env.RATE_LIMIT_SECRET)}`
    : undefined;

  return sendEmail({
    to: env.CONTACT_TO_EMAIL,
    // Starts with our own words, not the visitor's: less room for phishing that looks like Atlas
    subject: `Formulario de contacto · ${projectTypeLabel} · ${name}`,
    replyTo: email,
    idempotencyKey,
    inlineImages: [LOGO],
    react: (
      <ContactMessageAdmin
        logoUrl={`cid:${LOGO.contentId}`}
        name={name}
        company={company}
        email={email}
        phone={phone}
        projectTypeLabel={projectTypeLabel}
        message={message}
        consentedAt={CONSENT_TIME.format(new Date())}
      />
    ),
  });
}
