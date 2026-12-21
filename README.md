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

## Svensk versjon

Når siden åpnes på et `.se`-domene (julhalsning.variant.se) vises den svenske
versjonen. Tekstene ligger i `lib/locale.ts` (server) og `src/var-injector.js`
(redigeringspanelet). Lokalt kan du teste den svenske versjonen på
`http://sv.localhost:3000`.
