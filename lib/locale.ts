import type { VercelRequest } from "@vercel/node";

export type Locale = "nb" | "sv" | "en";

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
  en: {
    lang: "en",
    ogLocale: "en_US",
    defaultTitle: "Christmas greetings from Variant",
    defaultDescription: "Make your own Christmas card from Variant!",
    titleTo: (to: string) => `Christmas greetings to ${to}`,
    descriptionTo: "Merry Christmas from all of us at Variant!",
    imageAltTo: (to: string) =>
      `Christmas card from Variant to ${to}: Merry Xmas! From all of us at Variant`,
    imageAlt: "Christmas card from Variant: Merry Xmas! From all of us at Variant",
    labelTo: "To",
    labelGreeting: "Greeting",
    labelFrom: "From",
    defaultTo: "To you",
    defaultGreeting: "Merry Christmas!",
    defaultFrom: "From me",
    background: "background-en.jpg",
  },
} as const;

/**
 * Swedish on julhalsning.variant.se (any *.se host), English on
 * xmas.variantapp.com, Norwegian everywhere else. Locally, use
 * http://sv.localhost:3000 or http://en.localhost:3000.
 */
export function getLocale(req: VercelRequest): Locale {
  const host = String(req.headers.host ?? "")
    .toLowerCase()
    .split(":")[0];
  if (host.endsWith(".se") || host.startsWith("sv.")) return "sv";
  if (host === "xmas.variantapp.com" || host.startsWith("en.")) return "en";
  return "nb";
}

export function getStrings(locale: Locale) {
  return strings[locale];
}
