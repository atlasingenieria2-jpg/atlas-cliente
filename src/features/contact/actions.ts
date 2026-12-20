"use server";

import { reportError } from "@/lib/reportError";
import { checkRateLimit } from "@/services/redis/rateLimit";
import { sendContactMessageEmail } from "./contactEmails";
import { CONTACT_HONEYPOT_FIELD, contactSchema } from "./schema";

export type ContactActionResult = { error: boolean; message: string };

const SENT: ContactActionResult = { error: false, message: "Mensaje enviado" };
const FAILED: ContactActionResult = { error: true, message: "No pudimos enviar su mensaje." };

// Public action of the contact form (D5). Anyone can POST to it without the UI, so it trusts
// nothing: rate limit first (the cheapest check), then Zod on the raw values. The form sends
// getValues(), a plain object (see the contract in ./schema). Never throws to the client
export async function sendContactMessage(unsafeData: unknown): Promise<ContactActionResult> {
  try {
    const byIp = await checkRateLimit("contactForm");
    if (byIp.blocked) return { error: true, message: byIp.message };

    const parsed = contactSchema.safeParse(unsafeData);
    // The browser validated the same schema, so this means a page older than the last deploy
    // (or a request without the UI): no field is marked, and only a reload helps
    if (!parsed.success) {
      return { error: true, message: "No pudimos validar su mensaje. Recargue la página e intente de nuevo." };
    }
    const data = parsed.data;

    // A bot filled the hidden field: it sees the same success as a person, and nothing is sent
    if (data[CONTACT_HONEYPOT_FIELD]) return SENT;

    // Second layer, per sender: the schema already trims and lowercases the email
    const byEmail = await checkRateLimit("contactFormByEmail", data.email);
    if (byEmail.blocked) return { error: true, message: byEmail.message };

    // Awaited, not after(): the email is the only record of the message, so the visitor must
    // know if it failed (the form then shows the direct email). sendEmail reports the failure
    const sent = await sendContactMessageEmail(data);
    return sent.error ? FAILED : SENT;
  } catch (error) {
    reportError("Contact form action failed", undefined, error);
    return FAILED;
  }
}
