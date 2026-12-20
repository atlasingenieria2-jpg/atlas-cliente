// Notice to Atlas of a contact form message (D5). Sent to CONTACT_TO_EMAIL with the visitor
// as replyTo by src/features/contact/contactEmails.tsx (T5.2). The email IS the record
// of the message: there is no database (D2).
// Templates are PURE: they receive props and render. Never db, services or env.
import {
  EmailDivider,
  EmailEyebrow,
  EmailField,
  EmailHeading,
  EmailLayout,
  EmailLink,
  EmailNote,
} from "./shared/EmailLayout";

export type ContactMessageAdminProps = {
  logoUrl: string;
  name: string;
  company: string | null;
  email: string;
  phone: string; // normalized by contactSchema, e.g. "+573001234567"
  projectTypeLabel: string; // contactProjectTypeLabels[projectType], e.g. "Puente"
  message: string; // line breaks as \n
  // When the visitor authorized the data processing (contactSchema only lets true through), as
  // shown in Colombia, e.g. "17 de diciembre de 2026, 3:42 p. m.". The email is the record of
  // the message, so it also keeps the proof of the authorization (Decreto 1377 de 2013)
  consentedAt: string;
};

export function ContactMessageAdmin({
  logoUrl,
  name,
  company,
  email,
  phone,
  projectTypeLabel,
  message,
  consentedAt,
}: ContactMessageAdminProps) {
  const from = company ? `${name} (${company})` : name;
  // Defense in depth: contactSchema already validates both, but the template doesn't rely on it
  const mailto = `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
  const tel = `tel:${phone.replace(/[^\d+]/g, "")}`;
  return (
    <EmailLayout logoUrl={logoUrl} preview={`${from} · ${projectTypeLabel}`}>
      <EmailEyebrow>Formulario de contacto</EmailEyebrow>
      <EmailHeading>Nuevo mensaje de {name}</EmailHeading>

      {/* The name is already in the heading */}
      {company && <EmailField label="Empresa" value={company} />}
      <EmailField label="Correo" value={<EmailLink href={mailto}>{email}</EmailLink>} />
      <EmailField label="Teléfono" value={<EmailLink href={tel}>{phone}</EmailLink>} />
      <EmailField label="Tipo de proyecto" value={projectTypeLabel} />

      <EmailDivider />

      <EmailEyebrow>Mensaje</EmailEyebrow>
      <EmailNote text={message} />

      <EmailDivider />

      <EmailField
        label="Autorización de datos"
        value={`Sí, según la política de datos (Ley 1581 de 2012). ${consentedAt} (hora de Colombia).`}
      />
    </EmailLayout>
  );
}

// Sample data for the React Email preview server (pnpm email:dev), which serves
// templates/static under /static. Fictitious person and project.
ContactMessageAdmin.PreviewProps = {
  logoUrl: "/static/logo.png",
  name: "Laura Gómez Restrepo",
  company: "Constructora de ejemplo S.A.S.",
  email: "laura.gomez@ejemplo.co",
  phone: "+573001234567",
  projectTypeLabel: "Edificación",
  message:
    "Buenos días. Estamos desarrollando un edificio de vivienda en Montería y necesitamos el diseño estructural.\n\nTenemos el proyecto arquitectónico y el estudio de suelos. ¿Podemos agendar una reunión la próxima semana?",
  consentedAt: "17 de diciembre de 2026, 3:42 p. m.",
} satisfies ContactMessageAdminProps;

// The preview server needs a default export.
export default ContactMessageAdmin;
