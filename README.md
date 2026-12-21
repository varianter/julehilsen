# julehilsen

Julehilsen fra Variant

## Test lokalt

Krever Node.js 25 eller nyere.

Installer vercel cli:

```
npm i -g vercel
```

Kjør opp lokal serverless emulasjon:

```
vercel dev
```

Open Graph-bildet lages av `api/preview.ts` med [`@vercel/og`](https://vercel.com/docs/og-image-generation), uten native avhengigheter.

## Språkversjoner

Språket velges ut fra domenet:

- julhalsning.variant.se (alle `.se`-domener): svensk
- xmas.variantapp.com: engelsk
- alt annet: norsk

Tekstene ligger i `lib/locale.ts` (server) og `src/var-injector.js`
(redigeringspanelet). Forsiden (`assets/front-*.svg`) og bakgrunnen til
delingsbildet (`_files/background-*.jpg`) finnes i én versjon per språk.
Lokalt kan du teste på `http://sv.localhost:3000` og `http://en.localhost:3000`.
