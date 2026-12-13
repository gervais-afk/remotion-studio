import {useEffect, useState} from 'react';
import {getStaticFiles, staticFile, useRemotionEnvironment} from 'remotion';

const probes = new Map<string, Promise<boolean>>();

/** Remotion connaît le contenu de public/ dès la première frame. Seul le lecteur Vite doit le sonder. */
export const useOptionalFile = (file: string | null) => {
  const {isPlayer} = useRemotionEnvironment();
  const [result, setResult] = useState<{file: string; src: string | null}>();
  useEffect(() => {
    if (!file || !isPlayer) return;
    const src = staticFile(file);
    let probe = probes.get(src);
    if (!probe) {
      // Le serveur de développement peut renvoyer index.html avec un statut 200.
      probe = fetch(src, {method: 'HEAD'})
        .then((r) => r.ok && !r.headers.get('content-type')?.includes('text/html'))
        .catch(() => false);
      probes.set(src, probe);
    }
    let active = true;
    probe.then((ok) => {
      if (active) setResult({file, src: ok ? src : null});
    });
    return () => { active = false; };
  }, [file, isPlayer]);

  if (!file) return null;
  if (!isPlayer) return getStaticFiles().find((asset) => asset.name === file)?.src ?? null;
  // undefined : vérification en cours ; null : fichier absent.
  return result?.file === file ? result.src : undefined;
};
