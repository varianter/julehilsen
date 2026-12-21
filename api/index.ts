import type { VercelRequest, VercelResponse } from "@vercel/node";
import { join } from "path";
import { readFileSync } from "fs";
import LZString from "lz-string";
import { parse } from "querystring";
import { getLocale, getStrings } from "../lib/locale.js";

const base = join(import.meta.dirname, "..", "_files");
const template = readFileSync(join(base, "template.html"), "utf-8");

export default async (req: VercelRequest, res: VercelResponse) => {
  const key = Object.keys(req.query)[0] ?? "";
  const decompressedKey = LZString.decompressFromEncodedURIComponent(key);
  const keyDec = decompressedKey ? parse(decompressedKey) : {};
  const to = firstString(keyDec["input-til"]).trim();
  const t = getStrings(getLocale(req));

  const proto = req.headers["x-forwarded-proto"] == "http" ? "http" : "https";
  const origin = `${proto}://${req.headers.host}`;
  // Keep the raw query string (lz-string output can contain "+"), but always
  // point at "/" so /api/index and / share one canonical URL.
  const search = new URL(req.url ?? "/", origin).search;

  const values = {
    lang: t.lang,
    ogLocale: t.ogLocale,
    ogTitle: to ? t.titleTo(to) : t.defaultTitle,
    ogDescription: to ? t.descriptionTo : t.defaultDescription,
    ogUrl: `${origin}/${search}`,
    imageUrl: `${origin}/api/preview${search}`,
    imageAlt: to ? t.imageAltTo(to) : t.imageAlt,
    labelTo: t.labelTo,
    labelGreeting: t.labelGreeting,
    labelFrom: t.labelFrom,
    defaultTo: t.defaultTo,
    defaultGreeting: t.defaultGreeting,
    defaultFrom: t.defaultFrom,
  };

  const data = template.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    name in values ? escapeHtml(values[name as keyof typeof values]) : match,
  );

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(data);
};

function firstString(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
