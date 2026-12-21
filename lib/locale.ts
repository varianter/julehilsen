import type { VercelRequest } from "@vercel/node";

export type Locale = "nb" | "sv";

const strings = {
  nb: {
    lang: "nb",
    ogLocale: "nb_NO",
    defaultTitle: "Julehilsen fra Variant",
    defaultDescription: "Lag din egen julehilsen fra Variant!",
    titleTo: (to: string) => `Julehilsen til ${to}`,
    descriptionTo: "God jul fra alle oss i Variant!",
    imageAltTo: (to: string) =>
      `Julekort fra Variant til ${to}: God jul! Hilsen alle oss i Variant`,
    imageAlt: "Julekort fra Variant: God jul! Hilsen alle oss i Variant",
    labelTo: "Til",
    labelGreeting: "Hilsen",
    labelFrom: "Fra",
    defaultTo: "Til deg",
    defaultGreeting: "God jul!",
    defaultFrom: "Fra meg",
    background: "background.jpg",
  },
  sv: {
    lang: "sv",
    ogLocale: "sv_SE",
    defaultTitle: "Julhälsning från Variant",
    defaultDescription: "Skapa din egen julhälsning från Variant!",
    titleTo: (to: string) => `Julhälsning till ${to}`,
    descriptionTo: "God jul önskar vi alla på Variant!",
    imageAltTo: (to: string) =>
      `Julkort från Variant till ${to}: God jul! Önskar vi alla på Variant`,
    imageAlt: "Julkort från Variant: God jul! Önskar vi alla på Variant",
    labelTo: "Till",
    labelGreeting: "Hälsning",
    labelFrom: "Från",
    defaultTo: "Till dig",
    defaultGreeting: "God jul!",
    defaultFrom: "Från mig",
    background: "background-sv.jpg",
  },
} as const;

/**
 * Swedish on julhalsning.variant.se (any *.se host). Locally, use
 * http://sv.localhost:3000 to get the Swedish edition.
 */
export function getLocale(req: VercelRequest): Locale {
  const host = String(req.headers.host ?? "")
    .toLowerCase()
    .split(":")[0];
  return host.endsWith(".se") || host.startsWith("sv.") ? "sv" : "nb";
}

export function getStrings(locale: Locale) {
  return strings[locale];
}
