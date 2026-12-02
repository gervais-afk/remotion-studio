# Remotion Studio — Espace central Motion Design

Un seul dossier sur le Bureau regroupant tous vos projets vidéo Remotion avec **un unique `node_modules` partagé à la racine**.

## Structure

```text
Remotion-Studio\
├── package.json                 # Workspaces npm (node_modules unique)
├── node_modules\                # Dépendances Remotion 4.0.529, React 18, Three.js
├── shared\                      # Composants réutilisables (curseur, sous-titres, audio ducking…)
└── projects\
    ├── archicam-studio\         # Vidéo de présentation ArchiCam Studio (composition prête)
    ├── k1-mathinfo\             # Vidéos K1-MathInfo (4 exports finaux récents conservés)
    └── portfolio-video-cv\      # CV vidéo (dernières versions 16:9 V3 et 9:16 V4 conservées)
```

## Commandes rapides (depuis `Remotion-Studio\`)

- Prévisualiser **ArchiCam Studio** : `npm run studio:archicam`
- Rendre **ArchiCam Studio** en MP4 1080p : `npm run build:archicam`
- Prévisualiser **K1-MathInfo** : `npm run studio:k1`
- Prévisualiser **Portfolio Video CV** : `npm run studio:cv`

## Ajouter un nouveau projet vidéo

Créez un dossier `projects\<nom-du-projet>\` avec `package.json`, `tsconfig.json`, `remotion.config.ts` et `src\`. Il utilisera automatiquement le `node_modules` racine et pourra importer `../../../shared`.
