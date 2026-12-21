// Shared shell for every email (skill resend-email): html/head/preview/body, logo and footer.
// Templates only provide their content. Relative imports only: the preview (pnpm email:dev)
// bundles these files on its own.
import { Fragment, type ReactNode } from "react";
import { Body, Container, Head, Hr, Html, Img, Preview, Section, Text } from "react-email";
import { emailTheme as t } from "./theme";

type EmailLayoutProps = {
  preview: string; // inbox preview text (shown next to the subject)
  logoUrl: string; // the sender passes it: cid: of the inline logo when sending, /static/ in the preview
  children: ReactNode;
};

export function EmailLayout({ preview, logoUrl, children }: EmailLayoutProps) {
  return (
    <Html lang="es">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Keeps dark mode clients from inverting the surfaces */}
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
      </Head>
      <Preview>{preview}</Preview>
      <Body lang="es" style={{ backgroundColor: t.page, fontFamily: t.fontFamily, margin: 0, padding: "24px 0" }}>
        <Container
          style={{
            maxWidth: 560,
            margin: "0 auto",
            backgroundColor: t.canvas.background,
            borderTop: `3px solid ${t.accent}`,
          }}
        >
          <Section style={{ backgroundColor: t.brand.background, padding: "24px 24px 20px" }}>
            <Img src={logoUrl} alt={t.brandName} width={t.logo.width} height={t.logo.height} />
          </Section>

          <Section style={{ padding: "0 24px" }}>
            <Hr style={{ borderColor: t.canvas.border, margin: 0 }} />
          </Section>

          <Section style={{ backgroundColor: t.canvas.background, padding: "28px 24px 32px" }}>{children}</Section>

          <Section
            style={{
              backgroundColor: t.brand.background,
              borderTop: `1px solid ${t.canvas.border}`,
              padding: "20px 24px 24px",
            }}
          >
            <Text style={{ color: t.brand.muted, fontSize: 12, lineHeight: "18px", margin: 0 }}>
              {t.brandName} · {t.footerTagline}
              <br />
              {t.footerHelp}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Small reusable pieces so templates stay short and consistent.

/** Small mono label above the heading, like the section labels of the site */
export function EmailEyebrow({ children }: { children: ReactNode }) {
  return (
    <Text
      style={{
        color: t.canvas.muted,
        fontFamily: t.monoFamily,
        fontSize: 12,
        lineHeight: "16px",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        margin: "0 0 8px",
      }}
    >
      {children}
    </Text>
  );
}

export function EmailHeading({ children }: { children: ReactNode }) {
  return (
    <Text style={{ color: t.canvas.text, fontSize: 22, lineHeight: "28px", fontWeight: 700, margin: "0 0 20px" }}>
      {children}
    </Text>
  );
}

export function EmailDivider() {
  return <Hr style={{ borderColor: t.canvas.border, margin: "20px 0" }} />;
}

/** Label on its own line, value below: long values (emails, companies) wrap cleanly on a phone.
 *  A <br /> (not display: block) so they stay on separate lines in the plain-text part too */
export function EmailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Text style={{ margin: "0 0 14px", fontSize: 15, lineHeight: "22px", color: t.canvas.text }}>
      <span
        style={{
          color: t.canvas.muted,
          fontFamily: t.monoFamily,
          fontSize: 12,
          lineHeight: "16px",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      <br />
      {value}
    </Text>
  );
}

/** Boxed block of free text (e.g. the visitor's message). Each \n becomes a <br />: white-space
 *  is lost in the plain-text part, and the email is the only record of the message (D2) */
export function EmailNote({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <Text
      style={{
        color: t.canvas.text,
        fontSize: 15,
        lineHeight: "24px",
        overflowWrap: "anywhere",
        padding: "14px 16px",
        margin: 0,
        backgroundColor: t.canvas.surface,
        borderLeft: `3px solid ${t.brand.muted}`,
      }}
    >
      {lines.map((line, index) => (
        // Lines are static text, never reordered: the index is a stable key
        <Fragment key={index}>
          {index > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </Text>
  );
}

/** Link styled for the email body (plain <a>: email clients ignore most CSS on buttons) */
export function EmailLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} style={{ color: t.canvas.text, textDecoration: "underline" }}>
      {children}
    </a>
  );
}
