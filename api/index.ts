import { VercelRequest, VercelResponse } from "@vercel/node";
import { join } from "path";
import { readFileSync } from "fs";
import { decompressFromEncodedURIComponent } from "lz-string";
import { parse } from "querystring";

const base = join(__dirname, "..", "_files");
const template = readFileSync(join(base, "template.html"), "utf-8");

const DEFAULT_TITLE = "Julehilsen fra Variant";
const DEFAULT_DESCRIPTION = "Lag din egen julehilsen fra Variant!";

export default async (req: VercelRequest, res: VercelResponse) => {
  const key = Object.keys(req.query)[0] ?? "";
  const decompressedKey = decompressFromEncodedURIComponent(key);
  const keyDec = decompressedKey ? parse(decompressedKey) : {};
  const to = firstString(keyDec["input-til"]).trim();

  const proto = req.headers["x-forwarded-proto"] == "http" ? "http" : "https";
  const origin = `${proto}://${req.headers.host}`;
  // Keep the raw query string (lz-string output can contain "+"), but always
  // point at "/" so /api/index and / share one canonical URL.
  const search = new URL(req.url ?? "/", origin).search;

  const values = {
    ogTitle: to ? `Julehilsen til ${to}` : DEFAULT_TITLE,
    ogDescription: to
      ? `God jul fra alle oss i Variant!`
      : DEFAULT_DESCRIPTION,
    ogUrl: `${origin}/${search}`,
    imageUrl: `${origin}/api/preview${search}`,
    imageAlt: to
      ? `Julekort fra Variant til ${to}: God jul! Hilsen alle oss i Variant`
      : "Julekort fra Variant: God jul! Hilsen alle oss i Variant",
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
