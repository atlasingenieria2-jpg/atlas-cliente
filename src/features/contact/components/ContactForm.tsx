"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Controller, type FieldErrors, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { privacyPolicyPath, site } from "@/content/site";
import { textLinkClassName } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { sendContactMessage } from "../actions";
import {
  CONTACT_COMPANY_MAX,
  CONTACT_HONEYPOT_FIELD,
  CONTACT_MESSAGE_MAX,
  CONTACT_NAME_MAX,
  contactProjectTypeLabels,
  contactProjectTypes,
  type ContactFormValues,
  contactSchema,
  type ContactValues,
} from "../schema";

// projectType starts unanswered and dataConsent unchecked: nothing is chosen for the visitor
const EMPTY_VALUES: Partial<ContactFormValues> = {
  name: "",
  company: "",
  email: "",
  phone: "",
  message: "",
  dataConsent: false,
  [CONTACT_HONEYPOT_FIELD]: "",
};

// The fields in page order: a submit with errors focuses the first one from the top
const FIELD_ORDER = [
  "name",
  "company",
  "email",
  "phone",
  "projectType",
  "message",
  "dataConsent",
] as const satisfies readonly (keyof ContactFormValues)[];

/** aria-describedby from the ids that apply */
const ids = (...values: (string | false | undefined)[]) => values.filter(Boolean).join(" ") || undefined;

/** What the status region says after a submit: how many fields to fix, or why it wasn't sent */
type Status = { kind: "invalid"; count: number } | { kind: "error"; message: string };

// The action couldn't be reached: usually the network (reloading would erase what was written),
// rarely a page older than the last deploy (only a reload fixes it)
const UNREACHABLE =
  "No pudimos enviar su mensaje. Revise su conexión e intente de nuevo; si sigue fallando, recargue la página.";

// The contact form (T3.7, T5.2): validated in the browser with contactSchema, then the raw values
// go to sendContactMessage, which parses them again. Errors as text under each field, the field
// marked with aria-invalid and described by its error. A submit announces one thing in the status
// region (how many fields to fix, read before the focused first field reads its error, or why it
// wasn't sent, with the direct email), not one alert per field. Once sent, the form gives way to
// a confirmation, which takes the focus
export function ContactForm() {
  const [status, setStatus] = useState<Status | null>(null);
  // The address the message was sent from: once set, the confirmation replaces the form
  const [sentFrom, setSentFrom] = useState<string | null>(null);
  // The form's height when it was sent: from xl the confirmation keeps it, so the last section
  // before the footer doesn't shrink and pull the view down
  const [sentMinHeight, setSentMinHeight] = useState<number | undefined>(undefined);
  // A second submit while the first is on its way does nothing (the button stays enabled)
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const form = useForm<ContactFormValues, unknown, ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: EMPTY_VALUES,
    // RHF focuses in registration order (the Controller last): onInvalid follows the page
    shouldFocusError: false,
  });
  const { errors, isSubmitting } = form.formState;

  // An error lands below the submit button, off screen on a phone: bring it into view (no smooth
  // scrolling, atlas-design). Field errors don't need it: the focus goes to the first one
  useEffect(() => {
    if (status?.kind === "error") statusRef.current?.scrollIntoView({ block: "nearest" });
  }, [status]);

  // Empty first, then the new status on the next frame: the same message twice is announced twice
  function announce(next: Status) {
    setStatus(null);
    requestAnimationFrame(() => setStatus(next));
  }

  async function onValid(values: ContactValues) {
    try {
      // The raw values, not the parsed ones: the action parses them again (contract in ../schema)
      const result = await sendContactMessage(form.getValues());
      if (result.error) {
        announce({ kind: "error", message: result.message });
        return;
      }
      setStatus(null);
      setSentMinHeight(formRef.current?.offsetHeight);
      form.reset();
      setSentFrom(values.email);
    } catch {
      announce({ kind: "error", message: UNREACHABLE });
    }
  }

  function onInvalid(fieldErrors: FieldErrors<ContactFormValues>) {
    const invalid = FIELD_ORDER.filter((name) => fieldErrors[name]);
    announce({ kind: "invalid", count: invalid.length });
    if (invalid[0]) form.setFocus(invalid[0]);
  }

  // Back to an empty form, with the focus on its first field
  function writeAgain() {
    setSentFrom(null);
    requestAnimationFrame(() => form.setFocus("name"));
  }

  if (sentFrom) return <ContactSent email={sentFrom} minHeight={sentMinHeight} onWriteAgain={writeAgain} />;

  return (
    // method="post": the personal data never goes in the URL. It only sends with JavaScript:
    // before hydration the browser posts to "/", which ignores it. noValidate leaves it to contactSchema.
    // No aria-busy: it would hold back the status region's announcement; "Enviando…" says it
    <form
      ref={formRef}
      method="post"
      onSubmit={async (event) => {
        // A second submit while the first is validating or on its way does nothing
        if (sending.current) return event.preventDefault();
        sending.current = true;
        try {
          // handleSubmit calls preventDefault before its first await
          await form.handleSubmit(onValid, onInvalid)(event);
        } finally {
          sending.current = false;
        }
      }}
      noValidate
    >
      <FieldGroup>
        <div className="grid gap-6 md:grid-cols-2">
          <Field data-invalid={!!errors.name || undefined}>
            <FieldLabel htmlFor="contact-name">Nombre</FieldLabel>
            <Input
              id="contact-name"
              autoComplete="name"
              maxLength={CONTACT_NAME_MAX}
              enterKeyHint="next"
              aria-required
              aria-invalid={!!errors.name}
              aria-describedby={ids(errors.name && "contact-name-error")}
              {...form.register("name")}
            />
            <FieldError id="contact-name-error" errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.company || undefined}>
            <FieldLabel htmlFor="contact-company">
              Empresa <span className="font-normal text-muted-foreground">(opcional)</span>
            </FieldLabel>
            <Input
              id="contact-company"
              autoComplete="organization"
              maxLength={CONTACT_COMPANY_MAX}
              enterKeyHint="next"
              aria-invalid={!!errors.company}
              aria-describedby={ids(errors.company && "contact-company-error")}
              {...form.register("company")}
            />
            <FieldError id="contact-company-error" errors={[errors.company]} />
          </Field>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Field data-invalid={!!errors.email || undefined}>
            <FieldLabel htmlFor="contact-email">Correo</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              aria-required
              aria-invalid={!!errors.email}
              aria-describedby={ids(errors.email && "contact-email-error")}
              {...form.register("email")}
            />
            <FieldError id="contact-email-error" errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.phone || undefined}>
            <FieldLabel htmlFor="contact-phone">Teléfono</FieldLabel>
            <Input
              id="contact-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              aria-required
              aria-invalid={!!errors.phone}
              aria-describedby={ids(errors.phone && "contact-phone-error")}
              className="tabular-nums"
              {...form.register("phone")}
            />
            <FieldError id="contact-phone-error" errors={[errors.phone]} />
          </Field>
        </div>

        <Field data-invalid={!!errors.projectType || undefined}>
          <FieldLabel htmlFor="contact-project-type">Tipo de proyecto</FieldLabel>
          {/* Native select: the phone's own picker */}
          <NativeSelect
            id="contact-project-type"
            defaultValue=""
            aria-required
            aria-invalid={!!errors.projectType}
            aria-describedby={ids(errors.projectType && "contact-project-type-error")}
            {...form.register("projectType")}
          >
            <NativeSelectOption value="" disabled>
              Seleccione una opción
            </NativeSelectOption>
            {contactProjectTypes.map((type) => (
              <NativeSelectOption key={type} value={type}>
                {contactProjectTypeLabels[type]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError id="contact-project-type-error" errors={[errors.projectType]} />
        </Field>

        <Field data-invalid={!!errors.message || undefined}>
          <FieldLabel htmlFor="contact-message">Mensaje</FieldLabel>
          <Textarea
            id="contact-message"
            maxLength={CONTACT_MESSAGE_MAX}
            aria-required
            aria-invalid={!!errors.message}
            aria-describedby={ids(errors.message && "contact-message-error", "contact-message-hint")}
            {...form.register("message")}
          />
          {/* The error first, next to the field; the hint stays below it */}
          <FieldError id="contact-message-error" errors={[errors.message]} />
          <FieldDescription id="contact-message-hint" className="max-w-[60ch]">
            Cuéntenos el tipo de estructura, la ubicación y en qué etapa está.
          </FieldDescription>
        </Field>

        <Field data-invalid={!!errors.dataConsent || undefined}>
          <div className="flex items-start gap-3">
            <Controller
              control={form.control}
              name="dataConsent"
              render={({ field }) => (
                <Checkbox
                  id="contact-consent"
                  ref={field.ref}
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  aria-required
                  aria-invalid={!!errors.dataConsent}
                  aria-describedby={ids(errors.dataConsent && "contact-consent-error")}
                  // Centered on the label's first line: (21 px line of type-small − 20 px box) / 2
                  className="mt-px"
                />
              )}
            />
            {/* A native label: FieldLabel is type-control, too tight for two lines. 60 ch at most */}
            <label htmlFor="contact-consent" className="type-small max-w-[60ch] text-pretty">
              Autorizo a {site.name} a tratar mis datos personales para responder esta solicitud, según su{" "}
              <Link href={privacyPolicyPath} className={textLinkClassName}>
                política de datos
              </Link>{" "}
              (Ley 1581 de 2012).
            </label>
          </div>
          <FieldError id="contact-consent-error" errors={[errors.dataConsent]} />
        </Field>

        {/* Honeypot: off screen (sr-only, out of the flex flow), out of the accessibility tree and
            of the tab order, but not display: none, which bots skip. A person never fills it */}
        <div aria-hidden className="sr-only">
          <label htmlFor="contact-reference">No llene este campo</label>
          <input
            id="contact-reference"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...form.register(CONTACT_HONEYPOT_FIELD)}
          />
        </div>

        {/* Enabled while sending (a second submit is ignored): the label says what's happening.
            onMouseDown keeps the focus where it is: otherwise the focused field's blur shows its
            error (mode onTouched), pushes the button down before mouseup and the click is lost.
            The submit validates every field anyway; the keyboard is unaffected */}
        <Button
          type="submit"
          onMouseDown={(event) => event.preventDefault()}
          className="w-full md:w-auto md:self-start"
        >
          {isSubmitting ? "Enviando…" : "Enviar mensaje"}
        </Button>
      </FieldGroup>

      {/* Always in the accessibility tree (not display: none), so a message is announced when it
          appears; outside the FieldGroup so its gap doesn't count while it's empty */}
      <div ref={statusRef} role="status" className="scroll-mb-6 type-small">
        {/* Not sent (rate limit, a failed email, no connection): the data stays in the form, and
            the direct email is the way out */}
        {status?.kind === "error" ? (
          <p className="mt-6 hairline-t pt-4 text-pretty">
            <span className="text-destructive">{status.message}</span> Puede escribirnos directamente a{" "}
            <a href={`mailto:${site.email}`} className={cn(textLinkClassName, "wrap-anywhere")}>
              {site.email}
            </a>
            .
          </p>
        ) : null}
        {/* For screen readers only: on screen, every field shows its own error */}
        {status?.kind === "invalid" ? (
          <p className="sr-only">
            {status.count === 1 ? "Revise el campo marcado." : `Revise los ${status.count} campos marcados.`}
          </p>
        ) : null}
      </div>
    </form>
  );
}

type ContactSentProps = { email: string; minHeight?: number; onWriteAgain: () => void };

// What replaces the form once the message is sent. The title takes the focus once (tabIndex -1),
// so a screen reader reads it with its description and the keyboard continues from here. The
// hairline separates it from the direct contact while stacked; from xl it starts level with the
// "Contacto" label, like the form did, and keeps the form's height
function ContactSent({ email, minHeight, onWriteAgain }: ContactSentProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

  return (
    <div
      style={minHeight ? ({ "--contact-form-height": `${minHeight}px` } as CSSProperties) : undefined}
      className="flex flex-col items-start gap-3 hairline-t pt-6 xl:min-h-(--contact-form-height) xl:border-t-0 xl:pt-0"
    >
      {/* Not a control: the focus only moves the reading point, so no ring that makes it look
          like one (the "Enviar otro mensaje" button keeps its ring) */}
      <h3
        ref={titleRef}
        tabIndex={-1}
        aria-describedby="contact-sent-detail"
        className="type-h3 focus-visible:outline-none"
      >
        Recibimos su mensaje
      </h3>
      {/* The address on its own line: a hyphen in a domain would read as a hyphenation break */}
      <div id="contact-sent-detail" className="flex flex-col gap-2 type-body text-muted-foreground">
        <p>
          Le responderemos a <span className="block wrap-anywhere text-foreground">{email}</span>
        </p>
        <p>Gracias por escribirnos.</p>
      </div>
      <Button type="button" variant="link" onClick={onWriteAgain}>
        Enviar otro mensaje
      </Button>
    </div>
  );
}
