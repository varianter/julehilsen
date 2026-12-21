import { VercelRequest, VercelResponse } from "@vercel/node";
import { ImageResponse } from "@vercel/og";
import { readFileSync } from "fs";
import { join } from "path";
import { decompressFromEncodedURIComponent } from "lz-string";
import { parse } from "querystring";

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_NAME_LENGTH = 80;

const base = join(__dirname, "..", "_files");
const britti = readFileSync(join(base, "britti-500.ttf"));
const background = `data:image/jpeg;base64,${readFileSync(
  join(base, "background.jpg"),
).toString("base64")}`;

// Minimal element factory so we don't need React/JSX for a single image.
type Node = { type: string; props: Record<string, unknown> };
const h = (
  type: string,
  style: Record<string, unknown>,
  ...children: (Node | string)[]
): Node => ({ type, props: { style, children } });

export default async (req: VercelRequest, res: VercelResponse) => {
  const key = Object.keys(req.query)[0] ?? "";
  const decompressedKey = decompressFromEncodedURIComponent(key);
  const keyDec = decompressedKey ? parse(decompressedKey) : {};
  const to = truncate(String(keyDec["input-til"] ?? "").trim());

  const element = h(
    "div",
    {
      display: "flex",
      width: WIDTH,
      height: HEIGHT,
      backgroundImage: `url(${background})`,
      backgroundSize: `${WIDTH}px ${HEIGHT}px`,
      fontFamily: "Britti",
    },
    ...(to
      ? [
          h(
            "div",
            {
              position: "absolute",
              top: 150,
              left: 60,
              width: 560,
              display: "flex",
              flexDirection: "column",
            },
            h("div", { fontSize: 32, color: "#E43D47", marginBottom: 8 }, "Til"),
            h(
              "div",
              {
                fontSize: 56,
                lineHeight: 1.1,
                color: "#111111",
                display: "block",
                lineClamp: 2,
              },
              to,
            ),
          ),
        ]
      : []),
  );

  const image = new ImageResponse(element as any, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [{ name: "Britti", data: britti, weight: 500, style: "normal" }],
  });

  res.setHeader("Content-Type", "image/png");
  res.setHeader(
    "Cache-Control",
    "public, max-age=86400, s-maxage=31536000, immutable",
  );
  res.status(200).send(Buffer.from(await image.arrayBuffer()));
};

function truncate(text: string) {
  return text.length > MAX_NAME_LENGTH
    ? text.slice(0, MAX_NAME_LENGTH - 1).trimEnd() + "…"
    : text;
}
