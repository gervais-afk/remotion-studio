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
  /** Séance du Conseil Municipal */
  conseil: a('WhatsApp Image 2026-12-11 at 16.04.34 (1).jpeg'),
  /** Logo RDPC / CPDM */
  logoRdpc: a('OIP.webp'),
  /** Écharpes RDPC / OFRDPC / YCPDM */
  echarpes: a('EKR6THULMZHF7HUJPJDHB4WNJU.avif'),
} as const;
