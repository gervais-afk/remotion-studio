import {useState} from 'react';
import {Player} from '@remotion/player';
import {Master16x9, MASTER_DURATION} from './compositions/Master16x9';
import {Capsule9x16, CAPSULE_DURATION} from './compositions/Capsule9x16';
import {
  CapsuleEauSante,
  CapsuleEmploiLittoral,
  CapsuleNumBagyeli,
  CapsuleProximite,
  WHATSAPP_DURATION,
} from './compositions/CapsulesWhatsApp';
import {FPS, type Lang} from './theme';

const previews = [
  {label: 'Master 16:9', component: Master16x9, duration: MASTER_DURATION},
  {label: 'Capsule 9:16', component: Capsule9x16, duration: CAPSULE_DURATION},
  {label: 'Eau & santé', component: CapsuleEauSante, duration: WHATSAPP_DURATION},
  {label: 'Numérique & Bagyeli', component: CapsuleNumBagyeli, duration: WHATSAPP_DURATION},
  {label: 'Emploi & littoral', component: CapsuleEmploiLittoral, duration: WHATSAPP_DURATION},
  {label: 'Proximité', component: CapsuleProximite, duration: WHATSAPP_DURATION},
];

const BLUE = '#0066B3';
const GREEN = '#1B7F3A';
const GOLD = '#F5B700';
const RED = '#D62828';

/**
 * Aperçu web du projet Remotion (via @remotion/player).
 * Pour le rendu vidéo : `npx remotion studio` puis `npx remotion render Master16x9`.
 */
export default function App() {
  const [comp, setComp] = useState(previews[0]);
  const vertical = comp.component !== Master16x9;
  const [lang, setLang] = useState<Lang>('fr');

  const btn = (active: boolean) =>
    `px-4 py-2 rounded-lg font-bold text-sm transition ${
      active ? 'text-black' : 'text-white bg-white/10 hover:bg-white/20'
    }`;

  return (
    <div className="min-h-screen text-white" style={{background: 'radial-gradient(circle at 20% 0%, #0b3b66, #040d18 70%)'}}>
      <div className="h-1.5 w-full" style={{background: `linear-gradient(90deg, ${BLUE}, ${GREEN}, ${GOLD}, ${RED})`}} />
      <header className="max-w-6xl mx-auto px-5 pt-6 pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.3em] font-bold" style={{color: GOLD}}>
            COMMUNE DE LOKOUNDJÉ • MAIRIE DE FIFINDA
          </p>
          <h1 className="text-3xl md:text-4xl font-black">
            Projet de Société « S.O.S 2027–2032 »
          </h1>
          <p className="text-white/70 text-sm mt-1">Prévisualisation Remotion — Master 16:9, capsule 9:16 et série WhatsApp</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btn(lang === 'fr')} style={lang === 'fr' ? {background: BLUE, color: '#fff'} : {}} onClick={() => setLang('fr')}>
            FR
          </button>
          <button className={btn(lang === 'en')} style={lang === 'en' ? {background: BLUE, color: '#fff'} : {}} onClick={() => setLang('en')}>
            EN
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Composition">
          {previews.map((item) => (
            <button
              key={item.label}
              aria-pressed={item === comp}
              className={btn(item === comp)}
              style={item === comp ? {background: GOLD} : {}}
              onClick={() => setComp(item)}
            >
              {item.label} · {item.duration / FPS} s
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 pb-10">
        <div className="flex justify-center">
          <div
            className="rounded-2xl overflow-hidden border-2 shadow-2xl"
            style={{borderColor: GOLD, width: vertical ? 'min(100%, 40vh)' : '100%', aspectRatio: vertical ? '9 / 16' : '16 / 9'}}
          >
            <Player
              key={`${comp.label}-${lang}`}
              component={comp.component}
              inputProps={{lang}}
              durationInFrames={comp.duration}
              compositionWidth={vertical ? 1080 : 1920}
              compositionHeight={vertical ? 1920 : 1080}
              fps={FPS}
              controls
              loop
              clickToPlay
              acknowledgeRemotionLicense
              style={{width: '100%', height: '100%'}}
            />
          </div>
        </div>

        <section className="mt-8 grid md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <h2 className="font-black mb-2" style={{color: GOLD}}>Lancer le projet Remotion</h2>
            <pre className="bg-black/50 rounded-lg p-3 overflow-x-auto text-xs leading-6">{`npm install
npx remotion studio
npx remotion render Master16x9 out/master-fr.mp4
npx remotion render Master16x9 out/master-en.mp4 --props='{"lang":"en"}'
npx remotion render Capsule9x16 out/capsule.mp4
npm run render:wa-eau
npm run render:wa-num
npm run render:wa-emploi
npm run render:wa-prox`}</pre>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <h2 className="font-black mb-2" style={{color: GOLD}}>Clips Google Flow</h2>
            <p className="text-white/80 leading-6">
              Déposez <code className="text-yellow-300">sceneA.mp4</code> … <code className="text-yellow-300">sceneE.mp4</code> dans{' '}
              <code className="text-yellow-300">public/flow/</code>. Sans MP4, le lecteur anime l’image JPEG correspondante.
              Les visuels doivent se trouver dans <code className="text-yellow-300">public/assets/</code>.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
