import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, Img,
  interpolate, Loop, OffthreadVideo, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import profile from './generated/profile.json';
import {hasAsset, type FilmProps} from './media';
import {FPS, type SceneId} from './story';
import {World} from './three/World';
import {HOOK_FRAMES, chapterNumber, cueDelay as cueDelayIn, envAt, snap, TIMELINES, TimelineProvider, useTimeline} from './timeline';
import editPlan from '../public/captures-v2/manifest.json';

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Slightly underdamped: a soft, confident settle instead of a linear slide.
const SPRING = {damping: 16, stiffness: 120, mass: 0.8};

const Reveal: React.FC<React.PropsWithChildren<{delay?: number; className?: string}>> = ({children, delay = 0, className}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = snap(delay);
  const progress = spring({frame: frame - d, fps, config: SPRING});
  const fade = interpolate(frame, [d, d + 12], [0, 1], clamp);
  return <div className={className} style={{opacity: fade, transform: `translateY(${(1 - progress) * 34}px)`,
    filter: fade < 1 ? `blur(${(1 - fade) * 6}px)` : undefined}}>{children}</div>;
};

/** Word-by-word kinetic title: each word rises out of a mask with a staggered spring. */
const SplitWords: React.FC<{node: React.ReactNode; delay: number}> = ({node, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let counter = 0;
  const walk = (n: React.ReactNode): React.ReactNode => {
    if (typeof n === 'string') {
      return n.split(/(\s+)/).map((word, i) => {
        if (/^\s+$/.test(word) || word === '') return word;
        const d = snap(delay) + counter++ * 4; // one word per 16th note
        const p = spring({frame: frame - d, fps, config: SPRING});
        return <span key={i} className="word-mask"><span className="word" style={{transform: `translateY(${(1 - p) * 105}%)`}}>{word}</span></span>;
      });
    }
    if (React.isValidElement<{children?: React.ReactNode}>(n)) {
      return n.props.children === undefined ? n : React.cloneElement(n, {}, React.Children.map(n.props.children, walk));
    }
    if (Array.isArray(n)) return n.map(walk);
    return n;
  };
  return <>{React.Children.map(node, walk)}</>;
};

const Heading: React.FC<{eyebrow: string; title: React.ReactNode; text?: string}> = ({eyebrow, title, text}) =>
  <div className="heading"><Reveal><div className="eyebrow">{eyebrow}</div></Reveal>
    <h1><SplitWords node={title} delay={3}/></h1>
    {text && <Reveal delay={14}><p className="lede">{text}</p></Reveal>}
  </div>;

/** Counts up while the narration says the figure. */
const Counter: React.FC<{to: number; from: number; duration: number}> = ({to, from, duration}) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [from, from + duration], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <>{Math.round(to * k)}</>;
};

const Badge: React.FC<React.PropsWithChildren> = ({children}) => {
  const frame = useCurrentFrame();
  return <div className="badge" style={{opacity: interpolate(frame, [8, 18, 92, 105], [0, 1, 1, 0], clamp)}}>{children}</div>;
};

const ChapterTransition: React.FC<{label: string; mobile: boolean}> = ({label, mobile}) => {
  const frame = useCurrentFrame();
  // The persistent 3D network flies through the cut; this card only names the chapter.
  const alpha = interpolate(frame, [0, 5, 15, 24], [0, 1, 1, 0], clamp);
  const wipe = interpolate(frame, [0, 10, 14, 24], [0, 1, 1, 0], {...clamp, easing: ease});
  const rise = interpolate(frame, [0, 12, 24], [30, 0, -24], clamp);
  // Layering: veil (z 4) < 3D network flying through (z 5) < chapter card (z 6).
  return <>
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 4}}>
      <div className="chapter-wipe" style={{transform: `scaleY(${wipe})`, opacity: 0.9}}/>
    </AbsoluteFill>
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 6}}>
    <div className={`chapter-transition ${mobile ? 'is-mobile' : ''}`} style={{opacity: alpha, transform: `translateY(${rise}px)`}}>
      <span>EXPLORER / CONSTRUIRE</span><strong>{label}</strong><i style={{transform: `scaleX(${interpolate(frame, [0, 19], [0, 1], clamp)})`}}/>
    </div>
    </AbsoluteFill>
  </>;
};

const Missing: React.FC<{label: string}> = ({label}) => <div className="missing">
  <div className="missing-mark">REC</div><strong>Capture en préparation</strong>
  <span>{label}</span><small>Aucun écran reconstitué</small>
</div>;

const Media: React.FC<{media: FilmProps['media']; clip: string; phone?: boolean; label: string; image?: string; caption?: string}> =
({media, clip, phone = false, label, image, caption}) => {
  const video = media[clip];
  const frame = useCurrentFrame();
  const recordedApp = !!video && ['k1', 'archi', 'dataset'].includes(clip);
  const plans = editPlan.sources as Record<string, {segments?: {start: number; end: number; speed: number}[]}>;
  const segment = plans[clip]?.segments?.find(part => frame / FPS >= part.start && frame / FPS < part.end);
  const speed = segment?.speed ?? plans[clip]?.segments?.at(-1)?.speed ?? 1;
  // Device enters in perspective, settles almost flat, then drifts with a slow parallax.
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 6, fps, config: {damping: 22, stiffness: 70, mass: 1.2}});
  const rotY = (1 - enter) * -26 + Math.sin(frame / fps * 0.5) * 2.2 - 3;
  const rotX = (1 - enter) * 10 + Math.cos(frame / fps * 0.4) * 1.2 + 2;
  const depth = (1 - enter) * -180;
  return <figure className={`media ${phone ? 'phone' : 'screen'} ${recordedApp ? 'recording-portrait' : ''}`}
    style={{transform: `perspective(1600px) translateZ(${depth}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`, transformStyle: 'preserve-3d'}}>
    <div className="media-surface">
      {video ? <Loop durationInFrames={video.durationInFrames}>
        <OffthreadVideo src={staticFile(video.file)} muted trimBefore={video.trimBefore}
          style={{height: '100%', width: '100%', objectFit: 'contain'}} />
      </Loop> : image && hasAsset(image) ? <Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        : <Missing label={label}/>}
      {recordedApp && <div className="recording-speed">{speed > 1 ? `EXTRAIT ACCÉLÉRÉ ×${speed.toLocaleString('fr-FR')}` : 'EXTRAIT FILMÉ · VITESSE NORMALE'}</div>}
    </div>
    {recordedApp && <div className="recording-context">{(({k1: ['Retrouver', 'Relier', 'Documenter'], archi: ['Géométrie', 'Métrés', 'Estimation'], dataset: ['Préparer', 'Comparer', 'Documenter']} as Record<string, string[]>)[clip] ?? []).map((word, i) => <div key={word} style={{opacity: interpolate(frame, [12 + i * 9, 30 + i * 9], [0, 1], clamp), transform: `translateX(${interpolate(frame, [12 + i * 9, 30 + i * 9], [18, 0], clamp)}px)`}}><span>0{i + 1}</span>{word}</div>)}</div>}
    <figcaption>{recordedApp ? 'Vidéo fournie · écran filmé · extrait monté' : video ? `Enregistrement réel · ${label}` : image && hasAsset(image) ? caption : label}</figcaption>
  </figure>;
};

const Points: React.FC<{items: [string, string][]}> = ({items}) => <div className="points">
  {items.map(([title, text], index) => <Reveal key={title} delay={12 + index * 7}>
    <div className="point"><span className="point-number">0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></div>
  </Reveal>)}
</div>;

const Portrait: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const open = spring({frame: frame - 4, fps, config: {damping: 200}, durationInFrames: 34});
  const zoom = interpolate(frame, [0, 9 * fps], [1.12, 1.02], clamp); // slow Ken Burns
  return <div className="portrait-wrap" style={{clipPath: `inset(${(1 - open) * 100}% 0 0 0 round 0)`}}>
  {hasAsset('images/cv_portrait.jpg') ? <Img className="portrait" style={{transform: `scale(${zoom})`}} src={staticFile('images/cv_portrait.jpg')}/> : <div className="missing">Portrait indisponible</div>}
  <div className="portrait-note"><span>DOUALA / NGAOUNDÉRÉ</span><strong>Une approche de terrain.</strong></div>
</div>;
};


const Scene: React.FC<{id: SceneId; media: FilmProps['media']; duration: number; mobile: boolean}> = ({id, media, duration, mobile}) => {
  const frame = useCurrentFrame();
  const tl = useTimeline();
  // Items appear when the narration reaches them (cue start, relative to the chapter).
  const cueDelay = (cueId: number, sceneId: SceneId, offset = 0) => cueDelayIn(tl, cueId, sceneId, offset);
  const n = (sceneId: SceneId) => chapterNumber(tl, sceneId);
  const opacity = interpolate(frame, [0, 12, duration - 10, duration - 1], [0, 1, 1, 0], clamp);
  const exit = interpolate(frame, [duration - 14, duration - 1], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const portfolioKey = mobile ? 'mobile-portfolio' : 'desktop-portfolio';
  const timelineDelays = [cueDelay(2, 'parcours'), cueDelay(3, 'parcours'), cueDelay(4, 'parcours'), cueDelay(4, 'parcours', 75)];
  const lineGrow = interpolate(frame, [timelineDelays[0], timelineDelays[3] + 20], [0, 1], {...clamp, easing: ease});
  return <AbsoluteFill className={`scene scene-${id}`} style={{opacity, transform: `translateY(${-exit * 36}px) scale(${1 - exit * 0.02})`}}>
    {id === 'intro' && <Sequence from={HOOK_FRAMES} layout="none"><div className="intro-grid">
      <div><Heading eyebrow="IA APPLIQUÉE / DATA / CAMEROUN" title={<>Des données aux<br/><em>solutions utiles.</em></>} />
        <Reveal delay={12}><div className="identity">{profile.identity.name}</div><p className="role">{profile.cv.fr.title}</p></Reveal>
        <Reveal delay={20}><div className="intro-rule"/><p className="intro-detail">Recherche documentaire<br/>Automatisation · Analytique</p></Reveal>
      </div><Reveal className="portrait-column" delay={5}><Portrait/></Reveal>
    </div></Sequence>}

    {id === 'parcours' && <div className="journey-grid"><Heading eyebrow={`${n('parcours')} / PARCOURS`} title={<>La technique,<br/><em>le sens du terrain.</em></>} text="Comprendre un métier. Documenter. Construire avec méthode."/>
      <div className="timeline"><div className="timeline-line" style={{transform: `scaleY(${lineGrow})`}}/>
        {[
          ['2015–2016', 'Génie civil', 'Licence & BTS · ISTDI / IUC Douala'],
          ['2018 — présent', 'Sûreté aéroportuaire', 'Agent AVSEC · CCAA'],
          ['Déc. 2025–2027', 'IA appliquée', 'Master professionnel en cours · Université de Ngaoundéré'],
          ['Mars 2026 — présent', 'Consultant IA & Data', 'Activité indépendante'],
        ].map(([date, title, detail], i) => <Reveal key={date} delay={timelineDelays[i]}><div className="timeline-item">
          <span className="timeline-dot"/><div className="eyebrow">{date}</div><h2>{title}</h2><p>{detail}</p>
        </div></Reveal>)}
      </div>
    </div>}

    {id === 'portfolio' && <div className="project-grid portfolio-grid">
      <div><Heading eyebrow={`${n('portfolio')} / PORTFOLIO`} title={<>Explorer.<br/>Comprendre.<br/><em>Vérifier.</em></>} text="Trois projets sélectionnés, avec leur contexte et leurs limites."/>
        <Badge>Navigation réelle · sans reconstitution</Badge><div className="small-url">portfolio-gervais.vercel.app</div></div>
      <Reveal className="visual-column" delay={8}><Media media={media} clip={portfolioKey} phone={mobile} label="Portfolio"/></Reveal>
    </div>}

    {id === 'k1' && <div className="project-grid">
      <div><Heading eyebrow={`${n('k1')} / RECHERCHE DOCUMENTAIRE`} title={<>K1-MathInfo<br/><em>Relier les savoirs.</em></>}/>
        <div className="project-context">Projet de Master · Université de Ngaoundéré<br/>En binôme avec <strong>ABDOUL AZIZ Hamadou</strong></div>
        <Reveal delay={cueDelay(8, 'k1', -24)}><div className="stat"><strong><Counter to={525} from={cueDelay(8, 'k1', -20)} duration={50}/></strong><span>travaux universitaires<br/>2010–2026</span></div></Reveal>
        <Points items={[
          ['Retrouver & citer', 'Recherche hybride, références et abstention.'],
          ['Relier & analyser', 'Jaccard pondéré · entrepôt OLAP à six dimensions.'],
        ]}/>
      </div><div className="visual-column"><Reveal delay={8}><Media media={media} clip="k1" label="K1-MathInfo"
        image={frame >= 10 * FPS ? 'images/k1-graph.webp' : 'images/k1-interface.webp'}
        caption={frame >= 10 * FPS ? 'Image fournie · graphe, noms floutés' : 'Image fournie · interface de démonstration'}/></Reveal>
        <div className="scope-note">Contribution personnelle transversale. La pertinence dépend du corpus ; aucune absence d’erreur garantie.</div>
      </div>
    </div>}

    {id === 'archi' && <div className="project-grid"><div>
      <Heading eyebrow={`${n('archi')} / IA × GÉNIE CIVIL`} title={<>Archi Cam AI<br/><em>Du plan à l’estimation.</em></>}/>
      <div className="project-context">Projet personnel · Google Applied Africa AI Lab</div>
      <Points items={[
        ['Structurer', 'Géométrie et informations du bâtiment.'],
        ['Préparer', 'Métrés, quantités et documents de chiffrage.'],
      ]}/><Badge>Génie civil × développement logiciel</Badge>
    </div><div className="visual-column"><Reveal delay={8}><Media media={media} clip="archi" label="Archi Cam AI" image="images/archi-building.webp"
      caption="Illustration conceptuelle · pas un bâtiment construit"/></Reveal>
      <div className="scope-note">Illustration conceptuelle, pas un chantier réalisé. Livrables à vérifier par un professionnel ; aucune conformité automatique revendiquée.</div>
    </div></div>}

    {id === 'dataset' && <div className="project-grid"><div>
      <Heading eyebrow={`${n('dataset')} / AUTOMATISATION DATA`} title={<>Dataset Automator<br/><em>{mobile ? 'De la donnée au notebook.' : <>De la donnée<br/>au notebook.</>}</em></>}/>
      <div className="project-context">Prototype individuel · Google Cloud #AllThingsAgentic Hackathon</div>
      <Points items={[
        ['Orchestrer & préparer', 'TypeScript / Python · Genkit / MCP · CSV'],
        ['Comparer & documenter', 'Optuna · MLflow · génération de notebooks'],
      ]}/>
    </div><div className="visual-column"><Reveal delay={8}><Media media={media} clip="dataset" label="Dataset Automator" image="images/dataset-interface.webp"
      caption="Image du prototype · certaines vues et métriques simulées"/></Reveal>
      <div className="scope-note">Prototype partiellement simulé, pas un produit en production. Connecteurs démonstratifs ; évaluation à renforcer.</div>
    </div></div>}

    {id === 'cv' && <div className="cv-grid"><div>
      <Heading eyebrow={`${n('cv')} / MON CV`} title={<>Un parcours lisible.<br/><em>Sur tous les écrans.</em></>} text="Expérience, formation et projets, sans confondre leurs périmètres."/>
      <Points items={[
        ['Développement', 'Python · TypeScript · FastAPI'],
        ['Données & recherche', 'SQL · Neo4j · recherche hybride'],
        ['Qualité & suivi', 'pytest · Zod · MLflow'],
      ]}/>
    </div><Reveal className="phone-column" delay={8}><Media media={media} clip={!mobile && frame < 6 * FPS ? 'desktop-cv' : 'mobile-cv'} phone={mobile || frame >= 6 * FPS} label={!mobile && frame < 6 * FPS ? 'CV ordinateur' : 'CV mobile'}/></Reveal></div>}

    {id === 'contacts' && <div className="contact-grid"><div>
      <Heading eyebrow={`${n('contacts')} / ÉCHANGEONS`} title={<>Un besoin concret ?<br/><em>Parlons-en.</em></>} text="Opportunité IA & Data · mission · collaboration"/>
      <Reveal delay={12}><div className="contact-signature">{profile.identity.name}</div><p className="contact-location">Basé au Cameroun · Échanges à distance possibles</p></Reveal>
    </div><div className="contact-list">
      {[
        ['PORTFOLIO', 'portfolio-gervais.vercel.app'],
        ['GITHUB', 'github.com/gervais-afk'],
        ['EMAIL', 'contact@archicam-ai.com'],
        ['TÉLÉPHONE', '+237695353402'],
      ].map(([label, value], i) => <Reveal key={label} delay={8 + i * 7}><div className="contact-item"><span>{label}</span><strong>{value}</strong></div></Reveal>)}
      {hasAsset('contact-qr.png') && <Reveal delay={40}><div className="contact-qr"><Img src={staticFile('contact-qr.png')}/><span>Explorer le portfolio<br/><small>QR vérifié · lien direct</small></span></div></Reveal>}
    </div></div>}
  </AbsoluteFill>;
};

/** Opening hook: the 3D network spells the name while these lines frame it. */

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame: frame - 8, fps, config: SPRING});
  const out = interpolate(frame, [HOOK_FRAMES - 10, HOOK_FRAMES], [1, 0], clamp);
  return <AbsoluteFill className="hook" style={{opacity: Math.min(inn, out), zIndex: 2}}>
    <span style={{transform: `translateY(${(1 - inn) * -30}px)`}}>KOA MARIE</span>
    <i/>
    <span style={{transform: `translateY(${(1 - inn) * 30}px)`}}>IA &amp; DATA · CAMEROUN</span>
  </AbsoluteFill>;
};

/** Subtitle card: pops in per cue, with a live voice meter driven by the real mix envelope. */
const Subtitle: React.FC<{frame: number; absolute: number; text: string}> = ({frame, absolute, text}) => {
  const {fps} = useVideoConfig();
  const tl = useTimeline();
  const pop = spring({frame, fps, config: {damping: 18, stiffness: 160, mass: 0.6}});
  return <div className="subtitle" style={{opacity: Math.min(1, frame / 5), transform: `translateY(${(1 - pop) * 14}px) scale(${0.96 + pop * 0.04})`}}>
    <span className="voice-meter" aria-hidden>{[0, 3, 6, 9, 12].map((lag) => {
      const v = envAt(tl.voiceEnv, absolute - lag);
      return <i key={lag} style={{transform: `scaleY(${0.18 + v * 0.82})`}}/>;
    })}</span>
    <span>{text}</span>
  </div>;
};

export const Film: React.FC<FilmProps> = ({media, cut = 'full'}) => {
  const tl = TIMELINES[cut];
  return <TimelineProvider value={tl}><FilmBody media={media} /></TimelineProvider>;
};

const FilmBody: React.FC<{media: FilmProps['media']}> = ({media}) => {
  const tl = useTimeline();
  const {scenes, cues: subtitles} = tl;
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const mobile = height > width;
  const [fontHandle] = useState(() => delayRender('Chargement des polices locales'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('500 40px Manrope'),
      document.fonts.load('italic 400 60px Newsreader'),
    ]).then(() => continueRender(fontHandle)).catch(cancelRender);
  }, [fontHandle]);
  const activeIndex = scenes.findIndex((scene) => frame >= scene.start * FPS && frame < scene.end * FPS);
  const active = scenes[Math.max(0, activeIndex)];
  const subtitle = subtitles.find((cue) => frame >= cue.start * FPS && frame < cue.end * FPS);
  return <AbsoluteFill className={`film ${mobile ? 'mobile' : 'desktop'}`}>
    <style>{`
      @font-face {font-family: Manrope; src: url('${staticFile('fonts/manrope-latin.woff2')}') format('woff2'); font-weight: 200 800; font-style: normal; font-display: block;}
      @font-face {font-family: Newsreader; src: url('${staticFile('fonts/newsreader-latin-italic.woff2')}') format('woff2'); font-weight: 200 800; font-style: italic; font-display: block;}
    `}</style>
    <Audio src={staticFile(tl.soundtrack)}/>
    <div className="background-ring"/><div className="background-line"/>
    <World mobile={mobile} timeline={tl}/>
    <Sequence from={0} durationInFrames={HOOK_FRAMES}><Hook/></Sequence>
    <header className="masthead"><div><b style={{transform: `scale(${1 + envAt(tl.beatEnv, frame) * 0.12})`}}>KG</b><span>KOA GERVAIS / IA & DATA</span></div><span>{String(activeIndex + 1).padStart(2, '0')} — {active.label}</span></header>
    {scenes.map((scene) => <Sequence key={scene.id} from={scene.start * FPS} durationInFrames={(scene.end - scene.start) * FPS}>
      <Scene id={scene.id} media={media} duration={(scene.end - scene.start) * FPS} mobile={mobile}/>
    </Sequence>)}
    {scenes.filter(scene => ['k1', 'archi', 'dataset'].includes(scene.id)).map(scene => <Sequence key={`bridge-${scene.id}`} from={Math.round(scene.start * FPS) - 12} durationInFrames={24}><ChapterTransition label={scene.label} mobile={mobile}/></Sequence>)}
    <div className="subtitle-zone" style={{zIndex: 5}}>{subtitle && <Subtitle frame={frame - Math.round(subtitle.start * FPS)} absolute={frame} text={subtitle.text}/>}</div>
    <footer><span>KOA GERVAIS · IA & DATA</span><span>{String(Math.floor(frame / FPS / 60)).padStart(2, '0')}:{String(Math.floor(frame / FPS) % 60).padStart(2, '0')} / {String(Math.floor(durationInFrames / FPS / 60)).padStart(2, '0')}:{String(Math.round(durationInFrames / FPS) % 60).padStart(2, '0')}</span></footer>
    <div className="timeline-track">{scenes.map((scene) => <div key={scene.id} style={{flex: scene.end - scene.start}}>
      <div style={{transform: `scaleX(${interpolate(frame, [scene.start * FPS, scene.end * FPS], [0, 1], clamp)})`}}/>
    </div>)}</div>
  </AbsoluteFill>;
};
