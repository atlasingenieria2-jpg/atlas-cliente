// Data protection policy (Ley 1581 de 2012, Decreto 1377 de 2013), page /politica-de-datos (T5.2).
// DRAFT (D5): the client hasn't delivered its text. It states only what the site does (what the
// form asks, where the message goes, what Redis keeps) and the rights and terms of the law; the
// rest is null and shows as "Pendiente". The client validates and completes it before launch (T6.5).
// "{email}" in a text becomes a link to site.email.
import { site } from "./site";

export const privacyPolicy = {
  title: "Política de tratamiento de datos personales",
  lead: "Cómo tratamos los datos que nos deja en el formulario de contacto y cómo medimos las visitas al sitio.",
  // Under a "Borrador" label
  draftNotice: `Texto pendiente de validación por ${site.name}. Los datos marcados como pendientes se completan antes de publicar el sitio.`,
  // Pending: the date it takes effect
  effectiveDate: null as string | null,
} as const;

/** The controller (responsable del tratamiento). null = pending, never an invented value */
export const privacyPolicyController: readonly { label: string; value: string | null; email?: true }[] = [
  { label: "Responsable", value: site.name },
  { label: "NIT", value: null },
  { label: "Dirección", value: null },
  { label: "Teléfono", value: site.phone.display },
  { label: "Correo", value: site.email, email: true },
];

export type PrivacyPolicyBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: readonly string[] }
  // A fact only the client can give: shown as "label: Pendiente"
  | { kind: "pending"; label: string };

export type PrivacyPolicySection = {
  id: string;
  title: string;
  blocks: readonly PrivacyPolicyBlock[];
};

// After the controller's section (rendered from privacyPolicyController)
export const privacyPolicySections: readonly PrivacyPolicySection[] = [
  {
    id: "datos",
    title: "Qué datos recogemos",
    blocks: [
      {
        kind: "paragraph",
        text: "En el formulario de contacto le pedimos su nombre, su empresa (opcional), su correo, su teléfono, el tipo de proyecto y un mensaje. No le pedimos datos sensibles.",
      },
      {
        kind: "paragraph",
        text: "Para proteger el formulario de envíos abusivos, el sitio también usa la dirección IP de su conexión al momento de enviarlo.",
      },
      {
        kind: "paragraph",
        text: "Para saber cuántas personas visitan el sitio y qué páginas consultan, contamos las visitas de forma agregada, sin cookies y sin datos que lo identifiquen.",
      },
    ],
  },
  {
    id: "finalidad",
    title: "Para qué los usamos",
    blocks: [
      {
        kind: "paragraph",
        text: "Los datos del formulario, para responder su solicitud y dar seguimiento a la conversación sobre su proyecto. Solo los tratamos si usted lo autoriza al marcar la casilla del formulario; el correo que recibimos deja constancia de esa autorización.",
      },
      {
        kind: "paragraph",
        text: "La dirección IP y el correo, además, para proteger el formulario de envíos abusivos.",
      },
    ],
  },
  {
    id: "tratamiento",
    title: "Cómo los tratamos",
    blocks: [
      {
        kind: "paragraph",
        text: "Su mensaje nos llega como un correo a {email}. El sitio no guarda sus datos en una base de datos propia.",
      },
      {
        kind: "paragraph",
        text: "Estos servicios actúan como encargados del tratamiento y procesan los datos en servidores fuera de Colombia:",
      },
      {
        kind: "list",
        items: [
          "Vercel aloja el sitio y procesa cada solicitud, incluida su dirección IP. También cuenta las visitas (Vercel Web Analytics): no usa cookies y solo entrega cifras agregadas, como las páginas vistas o el tipo de dispositivo.",
          "Resend envía el correo y puede conservar una copia del envío por un tiempo limitado.",
          "Upstash, para limitar los envíos repetidos, guarda por un tiempo corto un código irreversible calculado a partir de su IP y de su correo, nunca los datos en sí. Ese código se borra solo en pocas horas.",
          "Sentry recibe los informes de los errores técnicos del sitio: qué falló, en qué página y con qué navegador. Está configurado para no recibir su IP, sus cookies ni lo que escribe en el formulario.",
        ],
      },
      { kind: "pending", label: "Tiempo durante el que conservamos los mensajes" },
    ],
  },
  {
    id: "derechos",
    title: "Sus derechos",
    blocks: [
      { kind: "paragraph", text: "Como titular de los datos, según el artículo 8 de la Ley 1581 de 2012, usted puede:" },
      {
        kind: "list",
        items: [
          "Conocer, actualizar y rectificar sus datos.",
          "Pedir prueba de la autorización que nos dio.",
          "Saber qué uso les hemos dado.",
          "Revocar la autorización o pedir que los suprimamos.",
          "Acceder a ellos de forma gratuita.",
          "Presentar quejas ante la Superintendencia de Industria y Comercio.",
        ],
      },
    ],
  },
  {
    id: "consultas",
    title: "Cómo ejercerlos",
    blocks: [
      {
        kind: "paragraph",
        text: "Escríbanos a {email} con su nombre, lo que solicita y un medio para responderle. Atendemos las consultas en un máximo de diez días hábiles y los reclamos en un máximo de quince días hábiles, como indican los artículos 14 y 15 de la Ley 1581 de 2012.",
      },
    ],
  },
];
