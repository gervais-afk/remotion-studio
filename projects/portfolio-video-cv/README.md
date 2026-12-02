# CV vidéo — KOA Marie Gervais Nelly

Projet local Remotion/React/TypeScript ; aucune modification du portfolio ou du studio K1, aucun commit/push/déploiement.

## Version narrée

- Formats : `CV-Desktop` 1920×1080 et `CV-Mobile` 1080×1920, 30 i/s.
- Durée après mesure de la narration : **120,9 secondes**, 3 627 images.
- Voix : `google/gemini-3.8-flash-tts`, Charon. Essai masculin avec direction d’accent camerounais léger approuvé par l’utilisateur avant la narration complète. L’accent et la prononciation de chaque phrase restent à contrôler à l’écoute.
- Un appel pour l’essai puis **20 appels pour les 20 phrases**, sans réessai automatique. Cache et registre local dans `public/audio/narration/requests.json`. Prix non communiqué/vérifié.
- Authentification exclusivement via le chargeur interne existant, sans affichage ni copie des identifiants. Écritures des générateurs limitées à `video-cv` par garde Python.
- Musique instrumentale originale synthétisée localement, sans enregistrement tiers ni appel API, essai approuvé. Provenance : `public/audio/music-provenance.json`.
- Mixage local : musique abaissée pendant la voix, normalisation deux passes. WAV final mesuré **−16 LUFS, −2,58 dBTP**, LRA 5,8. Rapport `out/audio-checks.json`. L’encodage AAC des exports est contrôlé séparément.
- **Sous-titres intégrés uniquement**, placés selon le début et la durée réelle de chaque fichier vocal. Aucun alignement mot à mot revendiqué, ni version sans sous-titres ou SRT livré.

Les scènes sont ajustées à la voix sans accélérer celle-ci. Le scénario éditorial d’origine reste dans `src/story.ts`, le minutage mesuré dans `src/generated/narration.json`.

## Captures et vérité des images

Quatre enregistrements de `https://portfolio-gervais.vercel.app` :

| Source | Durée brute | Résolution |
|---|---:|---:|
| Portfolio ordinateur | 78,32 s | 1440×900 |
| CV ordinateur | 8,52 s | 1440×900 |
| Portfolio mobile | 81,56 s | 390×844 |
| CV mobile | 19,96 s | 390×844 |

Le portfolio enregistré parcourt les sections et les six fiches ; le CV en ligne est parcouru dans les deux formats. Les enregistrements bruts restent entiers ; le film en sélectionne des passages, **il ne montre pas intégralement chaque page**. Les marqueurs du manifeste sont relatifs à la fin du chargement, pas des timestamps vidéo exacts. Ils ne pilotent pas le montage. Aucun clic sur les liens externes, aucun envoi ou formulaire.

**V2 :** les scènes K1/Archi/Dataset utilisent maintenant les trois vidéos fournies par l’utilisateur (360×640, écrans filmés), sans étirement, avec mention de vitesse. Les images restent disponibles comme secours. Archi ne constitue pas la preuve d’un chantier réalisé ; Dataset reste un prototype partiellement simulé. Les prises de vue et leur faible résolution d’origine limitent la lisibilité des petits textes.

Dérivés silencieux dans `public/captures-v2` ; choix, vitesses et empreintes des originaux dans `manifest.json`. Archi : 1–9 s ×1,5, 12–22 s ×2, 23–30 s ×1,5. K1 : 0,5–15,5 s vitesse normale puis 32–37,125 s ×1,25. Dataset corrigé après contrôle : 9–16 s vitesse normale puis 22–31,8 s ×1,25, avec maintien final de 0,16 s. L’intervalle source 16–22 s est exclu car des fragments d’identifiants y ont été repérés ; aucune valeur transcrite. Les passages connexion/paramètres sensibles repérés sont exclus ; bande supérieure masquée (96 px sur 640 pour Dataset). Contrôle échantillonné, sans garantie d’inspection humaine de chaque image. Si les clés aperçues dans l’original sont actives, leur révocation/rotation reste recommandée avant de partager cette source. Portfolio desktop/mobile : départ source à 6 s, suppression du chargement initial responsable du blanc vers 26 s.

Animations V2 : Three.js / React Three Fiber, shader GLSL sobre ivoire/teal, géométrie/orbites déterministes pilotées par la frame. Inserts courts intro/contact et transitions de 24 frames avant les trois projets ; pas de données ou performances simulées ajoutées. Voix, musique et fichier `public/audio/mix-final.wav` réutilisés **sans nouvel appel TTS**. Sauvegarde source précédente : `out/source-v1.zip`. Les originaux et MP4 V1 sont conservés.

Le CV ordinateur apparaît au début de sa scène en paysage, suivi du CV mobile dans un téléphone ; la composition verticale montre le CV mobile. Le QR final a été décodé et vérifié : `https://portfolio-gervais.vercel.app/`. Les adresses ne sont pas cliquables dans un MP4.

Sources factuelles : copies locales de `../profile.json`, images et polices du portfolio, avec licences OFL conservées. Aucun nouveau diplôme, résultat client ni promesse de conformité.

## Fichiers de livraison

Exports prévus dans `out/` :

- V2 : `CV_GERVAIS_FR_16x9_V2_SOUS_TITRE.mp4`
- V2 : `CV_GERVAIS_FR_9x16_V2_SOUS_TITRE.mp4`
- V1 conservés : mêmes noms sans `_V2`.

Les rapports V2 sont `out/export-checks-v2.json`, les planches `out/qa-v2` et les images de précontrôle `out/stills-v2`. `scripts/render-v2-checks.mjs` teste les frames 3D, les projets et le passage à 26 s avec Chromium/ANGLE.

Leur présence et le rapport `out/export-checks.json` attestent la fin des exports et du contrôle technique, pas une certification audiovisuelle. Vérification complète du décodage, dimensions, durée, présence audio et niveau sonore ; huit images extraites par format pour revue visuelle échantillonnée. Un visionnage/une écoute continus restent nécessaires avant publication.

## Commandes locales

Les dépendances sont accessibles par une junction `node_modules` vers celles du studio de référence. Aucune installation ni modification de ses dépendances n’a été effectuée.

```powershell
node scripts/prepare-assets.mjs
node node_modules/typescript/bin/tsc --noEmit
node node_modules/@remotion/cli/remotion-cli.js studio src/index.ts
node scripts/render-stills.mjs
node scripts/render-final.mjs
& 'C:\Users\HP\anaconda3\python.exe' -B -X utf8 scripts/check_exports.py
```

`render-final.mjs` regroupe le bundle et les deux exports avec audio, et refuse d’écraser les livrables existants. Les scripts npm de rendu individuel gardent des noms de sortie alternatifs, avec audio.

Scripts de génération, à ne pas relancer inutilement :

- `capture_site.py` : captures publiques ; refuse d’écraser les quatre vidéos.
- `probe_voice.py` : interface technique du chargeur, aucun secret affiché.
- `generate_voice_sample.py` : essai validé ; refuse tout second appel.
- `generate_narration.py` : phrases en cache, refuse les réessais après échec.
- `generate_music.py` : composition locale originale ; refuse l’écrasement.
- `mix_audio.py` : normalisation et mix local reproductibles, sans appel API.
- `check-captures.py` : quatre vidéos brutes entièrement décodées, aucune erreur JS enregistrée.

Tous les contenus `public/` restent locaux : ne pas les déployer tels quels. Ils incluent sources audio, essais et registres techniques dépourvus d’identifiants ; seuls les deux MP4 sont prévus pour livraison.
