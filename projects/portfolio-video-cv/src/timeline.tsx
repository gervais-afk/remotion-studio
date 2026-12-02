// One film, two cuts. Everything time-based (chapters, captions, soundtrack,
// audio envelopes, beat grid) comes from a generated timeline, never from globals.
import {createContext, useContext} from 'react';
import full from './generated/timeline-full.json';
import short from './generated/timeline-short.json';
import type {SceneId} from './story';

export type Cut = 'full' | 'short';
export type Cue = {id: number; start: number; end: number; text: string; file: string};
export type TimelineScene = {id: SceneId; start: number; end: number; label: string};
export type Timeline = {
  name: Cut; fps: number; beatFrames: number; durationInFrames: number; soundtrack: string;
  scenes: TimelineScene[]; cues: Cue[]; voiceEnv: number[]; beatEnv: number[];
};

export const TIMELINES = {full, short} as unknown as Record<Cut, Timeline>;
const TimelineContext = createContext<Timeline>(TIMELINES.full);
export const TimelineProvider = TimelineContext.Provider;
export const useTimeline = () => useContext(TimelineContext);

export const envAt = (env: number[], frame: number) =>
  env[Math.max(0, Math.min(env.length - 1, Math.round(frame)))] ?? 0;

/** Music sections restart on every chapter, so local frames snap to the 8th-note grid (8 frames). */
export const snap = (frames: number, grid = 8) => Math.round(frames / grid) * grid;

/** Frames from the chapter start to a narration sentence, or `fallback` if this cut omits it. */
export const cueDelay = (tl: Timeline, cueId: number, sceneId: SceneId, offset = 0, fallback = 24) => {
  const scene = tl.scenes.find((s) => s.id === sceneId);
  const cue = tl.cues.find((c) => c.id === cueId);
  if (!scene || !cue) return fallback;
  return Math.max(6, Math.round((cue.start - scene.start) * tl.fps) + offset);
};

/** Chapter number as shown in eyebrows ("03 / …"), following the current cut. */
export const chapterNumber = (tl: Timeline, sceneId: SceneId) =>
  String(Math.max(0, tl.scenes.findIndex((s) => s.id === sceneId))).padStart(2, '0');

/** Length of the opening 3D name hook, in frames. */
export const HOOK_FRAMES = 44;
