// Which email the contact form sends, to whom and with what subject (skill resend-email).
// The email IS the record of the message (D2, no database): the action awaits it.
import "server-only";
import { env as clientEnv } from "@/data/env/client";
import { env } from "@/data/env/server";
import { ContactMessageAdmin } from "@/features/emails/templates/ContactMessageAdmin";
import { reportError } from "@/lib/reportError";
import { hashIdentifier } from "@/services/redis/rateLimit";
import { sendEmail, type SendEmailResult } from "@/services/resend/sendEmail";
import { contactProjectTypeLabels, type ContactValues } from "./schema";

// When the authorization was given (the moment the action runs), as read in Colombia
const CONSENT_TIME = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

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
    react: (
      <ContactMessageAdmin
        logoUrl={env.EMAIL_LOGO_URL ?? `${clientEnv.NEXT_PUBLIC_BASE_URL}/email/logo.png`}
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
