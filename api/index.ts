import { NowRequest, NowResponse } from "@vercel/node";
import { join } from "path";
import { readFileSync } from "fs";
import { decompressFromEncodedURIComponent } from "lz-string";
import { parse } from "querystring";

const base = join(__dirname, "..", "_files");
const template = readFileSync(join(base, "template.html"), "utf-8");
// All texts per language (card defaults, editor UI, link preview). See _files/i18n.json.
const config = JSON.parse(readFileSync(join(base, "i18n.json"), "utf-8"));

type Field = "to" | "msg" | "from";
const FIELDS: Field[] = ["to", "msg", "from"];

// What is inside the compressed part of a share link. These are the keys from the
// first version of the site, so keep them as they are or old links stop working.
const KEYS: { [field in Field]: string } = {
  to: "input-til",
  msg: "input-hilsen",
  from: "input-fra",
};

// Added by the rewrites in vercel.json for /en/sindre-holm. Not part of the card.
const ROUTING_PARAMS = ["lang", "slug"];

// Nobody has a legitimate link this long. Skip decompressing anything bigger.
const MAX_BLOB_LENGTH = 4000;

// Only a sanity cap. The editor has stricter limits for new cards (_files/i18n.json),
// but the old site had none, so old cards must not be cut short.
const MAX_FIELD_LENGTH = 2000;

// "/en/..." in the address -> language key in i18n.json
const languageByPath: { [path: string]: string } = {};
Object.keys(config.languages).forEach((key) => {
  languageByPath[config.languages[key].path] = key;
});

const HTML_ESCAPES: { [char: string]: string } = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// The card text comes from the link, so anyone can put anything in it.
// Everything that ends up in the page is escaped.
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

// JSON that is safe to place inside an inline <script>.
const toScriptJson = (value: unknown) =>
  JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

const fill = (text: string, values: { [name: string]: string }) =>
  text.replace(/\{(\w+)\}/g, (_, name: string) => values[name] || "");

function clean(value: string | string[] | undefined, max: number): string {
  const text = Array.isArray(value) ? value[0] : value;
  if (typeof text !== "string") return "";
  const singleLine = text.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return Array.from(singleLine).slice(0, max).join("");
}

function pickLanguage(req: NowRequest): string {
  // vercel.json rewrites /en/... to /api/index?lang=en. Fall back to the path itself.
  const fromPath = /^\/(\w+)(?:[/?]|$)/.exec(req.url || "");
  const code = clean(req.query.lang, 10) || (fromPath ? fromPath[1] : "");
  return Object.prototype.hasOwnProperty.call(languageByPath, code)
    ? languageByPath[code]
    : config.default;
}

function readValues(blob: string | undefined) {
  const decompressed =
    blob && blob.length <= MAX_BLOB_LENGTH
      ? decompressFromEncodedURIComponent(blob)
      : null;
  const data: { [key: string]: string | string[] | undefined } = decompressed
    ? parse(decompressed)
    : {};

  // null = not in the link, so the card shows the language's default text.
  // An empty string stays empty: on old cards someone may have cleared a field.
  const values: { [field in Field]: string | null } = {
    to: null,
    msg: null,
    from: null,
  };
  FIELDS.forEach((field) => {
    if (data[KEYS[field]] !== undefined) {
      values[field] = clean(data[KEYS[field]], MAX_FIELD_LENGTH);
    }
  });
  return values;
}

export default async (req: NowRequest, res: NowResponse) => {
  const lang = pickLanguage(req);
  const language = config.languages[lang];

  // New links: /en/sindre-holm?c=<card>. Old links: /?<card>.
  const cardParams = Object.keys(req.query).filter(
    (name) => ROUTING_PARAMS.indexOf(name) === -1,
  );
  // Someone who got a card has the card in the link. Only the bare page
  // (/, /en, /sv) gets the editor, so recipients never see the edit panel.
  const shared = cardParams.length > 0;
  const blob = typeof req.query.c === "string" ? req.query.c : cardParams[0];
  const values = readValues(blob);

  const proto = req.headers["x-forwarded-proto"] == "http" ? "http" : "https";
  const ogDomain = `${proto}://${req.headers.host}`;
  const ogUrl = `${ogDomain}${req.url}`;
  const leadImageUrl = `${ogDomain}${language.ogImage}`;

  const ogTitle = values.from
    ? fill(language.og.title, { from: values.from })
    : language.og.titleDefault;
  const ogDescription = !shared
    ? language.og.descriptionDefault
    : values.to
      ? fill(language.og.description, { to: values.to })
      : language.og.descriptionNoTo;

  const boot = {
    lang,
    defaultLang: config.default,
    shared,
    limits: config.limits,
    languages: config.languages,
  };

  const unescaped: { [name: string]: string } = {
    bootJson: toScriptJson(boot),
  };
  const escaped: { [name: string]: string } = {
    htmlLang: language.htmlLang,
    ogLocale: language.ogLocale,
    ogDomain,
    ogTitle,
    ogDescription,
    leadImageUrl,
    ogUrl,
    cardTo: values.to !== null ? values.to : language.card.to,
    cardMsg: values.msg !== null ? values.msg : language.card.msg,
    cardFrom: values.from !== null ? values.from : language.card.from,
  };

  const data = template.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
    name in unescaped ? unescaped[name] : escapeHtml(escaped[name] || ""),
  );

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.status(200).send(data);
};
