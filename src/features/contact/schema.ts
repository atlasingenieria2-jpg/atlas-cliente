import "@/lib/zodJitless"; // first: before any import builds a schema (see the file)
import { z } from "zod";
import { projectCategories, projectCategoryLabels } from "@/content/projectSchema";
import { formatNumber } from "@/lib/format";

// The contact form (D5, T3.7). The form validates with this schema in the browser and the
// action (sendContactMessage, T5.2) parses the same raw values again, so both show the same messages. The copy
// speaks "de usted", like the hero's "Contáctenos". Optional texts arrive as "" and leave as
// null; the phone leaves normalized.
// Contract with the action: it receives a plain object (the form's getValues()), with every text
// as a string and dataConsent as a boolean. A FormData (a submit without JS) must be normalized
// first: the Radix checkbox posts "on" or nothing, and a missing field is null, which would fall
// through to Zod's default (English) messages.

export const CONTACT_NAME_MAX = 100;
export const CONTACT_COMPANY_MAX = 120;
export const CONTACT_MESSAGE_MIN = 10;
export const CONTACT_MESSAGE_MAX = 2000;

/** Name of the honeypot field: neutral, so the browser's autofill doesn't fill it for a person */
export const CONTACT_HONEYPOT_FIELD = "reference";

/** What the visitor wants to build: the portfolio categories, plus "Otro" */
export const contactProjectTypes = [...projectCategories, "other"] as const;
export type ContactProjectType = (typeof contactProjectTypes)[number];
export const contactProjectTypeLabels: Record<ContactProjectType, string> = {
  ...projectCategoryLabels,
  other: "Otro",
};

// Control characters: a single-line field (name, company) may end up in the email's subject, so
// it takes none; the message keeps its line breaks and tabs. Both also reject the C1 controls,
// the Unicode line separators and the bidi overrides (a U+202E would show the subject reversed)
const CONTROL_CHARACTERS = /[\p{Cc}\u2028\u2029\u202A-\u202E\u2066-\u2069]/u;
const CONTROL_CHARACTERS_BUT_LINES = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069]/u;

/** Characters a phone may be written with: digits, a leading +, spaces, dots, hyphens and parentheses */
const PHONE_CHARACTERS = /^\+?[\d\s().-]+$/;
const PHONE_DIGITS = { min: 7, max: 15 } as const; // E.164 allows 15

/** "+57 300 123 4567" → "+573001234567"; "(604) 789-1234" → "6047891234" */
export const normalizePhone = (value: string) => value.trim().replace(/[\s().-]/g, "");

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escriba su nombre")
    .max(CONTACT_NAME_MAX, `Máximo ${CONTACT_NAME_MAX} caracteres`)
    .refine((value) => !CONTROL_CHARACTERS.test(value), "Escriba su nombre en una sola línea"),
  company: z
    .string()
    .trim()
    .max(CONTACT_COMPANY_MAX, `Máximo ${CONTACT_COMPANY_MAX} caracteres`)
    .refine((value) => !CONTROL_CHARACTERS.test(value), "Escriba el nombre de la empresa en una sola línea")
    .transform((value) => value || null),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Escriba su correo")
    .max(254, "El correo es demasiado largo")
    .pipe(z.email("Escriba un correo válido, por ejemplo nombre@empresa.co")),
  phone: z
    .string()
    .trim()
    .min(1, "Escriba su teléfono")
    .refine((value) => {
      if (!PHONE_CHARACTERS.test(value)) return false;
      const digits = value.replace(/\D/g, "").length;
      return digits >= PHONE_DIGITS.min && digits <= PHONE_DIGITS.max;
    }, "Escriba un teléfono válido, con indicativo si es de fuera de Colombia")
    .transform(normalizePhone),
  projectType: z.enum(contactProjectTypes, "Elija el tipo de proyecto"),
  message: z
    .string()
    // A form post sends line breaks as \r\n; the textarea's maxLength counts them as \n
    .transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(
      z
        .string()
        .min(1, "Cuéntenos sobre el proyecto")
        .min(CONTACT_MESSAGE_MIN, "Cuéntenos un poco más del proyecto")
        .max(CONTACT_MESSAGE_MAX, `Máximo ${formatNumber(CONTACT_MESSAGE_MAX)} caracteres`)
        .refine((value) => !CONTROL_CHARACTERS_BUT_LINES.test(value), "El mensaje tiene caracteres no válidos"),
    ),
  // Ley 1581 de 2012: the authorization is explicit, never checked beforehand
  dataConsent: z.boolean().refine((value) => value, "Necesitamos su autorización para responderle"),
  // Honeypot: hidden from people, filled by bots. It never fails validation (no message to
  // show, and a bot shouldn't learn it was caught): the action checks it and fakes a success
  // No max: an error here would have no field to show it (the action's body is capped at 1 MB)
  [CONTACT_HONEYPOT_FIELD]: z.string().optional(),
});

export type ContactFormValues = z.input<typeof contactSchema>;
export type ContactValues = z.output<typeof contactSchema>;
