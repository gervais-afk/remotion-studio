# Lokoundjé · S.O.S 2027–2032 — Vidéo de campagne (Remotion)

Commune de Lokoundjé — Mairie de Fifinda (Cameroun).

## Démarrage

```bash
npm install
npx remotion studio            # entrée : src/index.ts (détectée automatiquement)
```

Rendu :

```bash
npx remotion render Master16x9  out/master-fr.mp4
npx remotion render Master16x9  out/master-en.mp4 --props='{"lang":"en"}'
npx remotion render Capsule9x16 out/capsule-fr.mp4
npx remotion render Capsule9x16 out/capsule-en.mp4 --props='{"lang":"en"}'
```

`npm run dev` ouvre un aperçu web (via `@remotion/player`) des deux compositions avec bascule FR/EN.

## Compositions (`src/Root.tsx`)

| ID | Format | FPS | Durée | Props |
|----|--------|-----|-------|-------|
| `Master16x9`  | 1920×1080 | 30 | 135 s (4050 f) | `lang: 'fr' \| 'en'` (défaut `fr`) |
| `Capsule9x16` | 1080×1920 | 30 | 45 s (1350 f)  | `lang: 'fr' \| 'en'` |

## Séquences de `Master16x9`

| # | Temps | Contenu |
|---|-------|---------|
| 1 | 0–5 s    | Accroche choc : forage + slot `sceneA.mp4` |
| 2 | 5–20 s   | Zoom cartographique continu : Cameroun → Sud/Océan → littoral → 36 villages (points dorés + compteur) → Fifinda → façade Mairie + logo RDPC + blason |
| 3 | 20–50 s  | Pilier 1 · Services Numériques : flux lumineux Fifinda ↔ villages, Bagyeli, `sceneB.mp4` |
| 4 | 50–80 s  | Pilier 2 · Opportunités Locales : 50 % vivres, 30 km littoral, Crédit Municipal, 10 jeunes/an, `sceneC.mp4` |
| 5 | 80–110 s | Pilier 3 · Souveraineté de Proximité : Conseil, 4 annexes, 108 km, 46 km, FEICOM/PNDP, `sceneD.mp4` |
| 6 | 110–135 s| Final : écharpes, rassemblement, `sceneE.mp4`, carton S.O.S + RDPC + Blason |

## Assets

* Images → `public/assets/` (noms exacts listés dans `src/lib/assets.ts`).
  Si un fichier manque, `SmartImg` affiche un repli propre au lieu de planter.
* Clips Google Flow → `public/flow/sceneA.mp4` … `sceneE.mp4`.
  `FlowVideoSlot` utilise `OffthreadVideo` si le MP4 existe, sinon un slot animé indicatif.

## Sous-titres

`src/data/subtitles.ts` contient les pistes `fr` et `en` (`master`, `capsule`) en secondes.
`DynamicSubtitles` affiche un bandeau très contrasté (pastille de langue, mots progressifs, chiffres en or).

## Calage des cartes

* `src/data/villages.ts` → `VILLAGE_POINTS` (36 points en % de la carte, point 0 = Fifinda) et
  `FIFINDA_ORIGIN` (origine du zoom sur l'encart Fifinda I & II). Ajustez-les pour les caler
  au pixel près sur vos cartes.
* Les phases du zoom sont définies dans `src/components/MapJourney.tsx` (`buildLayers`).

## Charte

Bleu RDPC `#0066B3` · Vert communal `#1B7F3A` · Or `#F5B700` · Rouge flamme `#D62828` (`src/theme.ts`).
