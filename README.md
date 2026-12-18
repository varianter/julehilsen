# julehilsen

Julehilsen fra Variant

## Test lokalt

Installer vercel cli:

```
npm i -g vercel
```

Kjør opp lokal serverless emulasjon:

```
vercel dev
```

For kjøring av `canvas` se: https://www.npmjs.com/package/canvas

## Språk

Kortet finnes på norsk (standard), engelsk og svensk. Språket ligger i adressen: `/no`, `/en` og `/sv` åpner redigeringspanelet på det språket. Delingslenken ser slik ut: `/en/sindre-holm?c=N4Ig…`. Navnet etter språket er bare «Fra»-feltet gjort lesbart, selve kortet ligger komprimert i `c`. Eldre lenker (`/?N4Ig…`) fungerer fortsatt og er norske. Adressene bygger på rewrites i `vercel.json`.

- Tekster (kortets standardtekster, redigeringspanelet og forhåndsvisning av lenken) ligger i `_files/i18n.json`.
- Forsiden ligger i `assets/front.svg`, `assets/front_eng.svg` og `assets/front_swe.svg`.
- Delingsbildene ligger i `assets/background.jpg`, `assets/background_eng.jpg` og `assets/background_swe.jpg`.

Den som får en lenke ser aldri redigeringspanelet. Det vises bare når siden åpnes uten innhold i lenken.
