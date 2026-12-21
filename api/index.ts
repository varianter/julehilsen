import { VercelRequest, VercelResponse } from "@vercel/node";
import { join } from "path";
import { readFileSync } from "fs";
import { decompressFromEncodedURIComponent } from "lz-string";
import { parse } from "querystring";

const base = join(__dirname, "..", "_files");
const template = readFileSync(join(base, "template.html"), "utf-8");

export default async (req: VercelRequest, res: VercelResponse) => {
  const key = Object.keys(req.query)[0];
  const decompressedKey = decompressFromEncodedURIComponent(key);
  const keyDec = decompressedKey ? parse(decompressedKey) : {};
  const input = keyDec["input-til"];

  const proto = req.headers["x-forwarded-proto"] == "http" ? "http" : "https";
  const ogDomain = `${proto}://${req.headers.host}`;
  const ogUrl = `${ogDomain}${req.url}`;
  const leadImageUrl = `${ogDomain}/assets/background.jpg`;
  // const leadImageUrl = `${ogDomain}/api/preview${req.url}`;

  const obj = {
    ogDomain,
    ogTitle: "Julehilsen fra Variant",
    ogDescription: input || "Lag din egen julehilsen fra Variant!",
    leadImageUrl,
    ogUrl,
  };
  const data = template.replace(/\{\{(\w+)\}\}/gi, function (_, name) {
    return obj[name as keyof typeof obj] as string;
  });

  res.setHeader("Content-type", "text/html");
  res.status(200).send(data);
};
