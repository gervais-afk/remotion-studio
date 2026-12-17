import {staticFile} from 'remotion';

const a = (name: string) => staticFile(`assets/${name}`);

/**
 * Tous les visuels locaux déposés dans `public/assets/`.
 * Si un fichier est absent, <SmartImg /> affiche un repli élégant (aucun crash).
 */
export const ASSETS = {
  /** Carte du Cameroun */
  mapCameroun: a('WhatsApp Image 2026-12-11 at 16.04.29 (1).jpeg'),
  /** Carte Sud → Océan → Lokoundjé + zoom Fifinda I & II */
  mapSud: a('WhatsApp Image 2026-12-11 at 16.04.32 (1).jpeg'),
  /** Contour littoral de Lokoundjé */
  mapLittoral: a('WhatsApp Image 2026-12-11 at 16.04.30.jpeg'),
  /** Carte des 36 villages de Lokoundjé */
  mapVillages: a('WhatsApp Image 2026-12-11 at 16.04.29.jpeg'),
  /** Façade de l'Hôtel de Ville de Fifinda */
  mairie: a('WhatsApp Image 2026-12-11 at 16.04.31.jpeg'),
  /** Rassemblement devant l'Hôtel de Ville */
  rassemblement: a('WhatsApp Image 2026-12-11 at 16.04.31 (1).jpeg'),
  /** Blason de la Mairie de Fifinda */
  blason: a('WhatsApp Image 2026-12-11 at 16.04.32.jpeg'),
  /** Borne-fontaine / forage */
  forage: a('WhatsApp Image 2026-12-11 at 16.04.34.jpeg'),
  /** Populations Bagyeli de Bipaga */
  bagyeli: a('WhatsApp Image 2026-12-11 at 16.04.31 (2).jpeg'),
  /** Bipaga 1 recadrée sur les deux adultes (bord bas au-dessus de l'enfant) */
  bagyeliPortrait: a('bagyeli-portrait.webp'),
  /** Séance du Conseil Municipal */
  conseil: a('WhatsApp Image 2026-12-11 at 16.04.34 (1).jpeg'),
  /** Logo RDPC / CPDM */
  logoRdpc: a('OIP.webp'),
  /** Écharpes RDPC / OFRDPC / YCPDM */
  echarpes: a('EKR6THULMZHF7HUJPJDHB4WNJU.avif'),
  /** Illustrations du programme, dans le style des scènes Flow. */
  pompe: a('pompe.webp'),
  clinique: a('clinique.webp'),
  etatCivil: a('etat-civil.webp'),
  paiement: a('paiement.webp'),
  vivres: a('vivres.webp'),
  bidou: a('bidou.webp'),
  littoral: a('littoral.webp'),
  route: a('route.webp'),
  /** Magasin de Bella — crédit cacao (illustration 3D) */
  magasin: a('magasin.jpg'),
  /** Château d'eau — fond du compteur eau potable */
  chateauEau: a('chateau-eau.jpg'),
} as const;
