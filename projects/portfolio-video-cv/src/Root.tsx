import React from 'react';
import {Composition, Still} from 'remotion';
import {Cover} from './Cover';
import {Film} from './Film';
import {resolveMedia, type FilmProps} from './media';
import './style.css';
import {TIMELINES} from './timeline';

const full: FilmProps = {media: {}, cut: 'full'};
const short: FilmProps = {media: {}, cut: 'short'};
export const Root: React.FC = () => <>
  <Composition id="CV-Desktop" component={Film} durationInFrames={TIMELINES.full.durationInFrames} fps={30}
    width={1920} height={1080} defaultProps={full}
    calculateMetadata={async () => ({props: {...await resolveMedia(), cut: 'full' as const}})}/>
  <Composition id="CV-Mobile" component={Film} durationInFrames={TIMELINES.full.durationInFrames} fps={30}
    width={1080} height={1920} defaultProps={full}
    calculateMetadata={async () => ({props: {...await resolveMedia(), cut: 'full' as const}})}/>
  <Composition id="CV-Mobile-Court" component={Film} durationInFrames={TIMELINES.short.durationInFrames} fps={30}
    width={1080} height={1920} defaultProps={short}
    calculateMetadata={async () => ({props: {...await resolveMedia(), cut: 'short' as const}})}/>
  <Still id="Cover-LinkedIn" component={Cover} width={1080} height={1350}/>
</>;
