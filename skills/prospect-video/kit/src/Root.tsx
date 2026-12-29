import React from 'react';
import { Composition } from 'remotion';
import { Video, totalFrames } from './Video';
import { FPS } from './theme';
import type { Props } from './types';
import { STRIP, Story, storyFrames } from './story/Story';
import type { StoryProps } from './story/types';

// Used only when the studio opens with no --props. Real videos pass videos/<slug>/props.json.
const placeholder: Props = {
  video: {
    meta: { brand: 'Your brand', locale: 'en-US' },
    beats: [{ id: 's01', say: 'Run npm run voice first, then open the studio with --props.', scene: { type: 'statement' } }],
  },
  timeline: { total: 4, beats: [{ id: 's01', start: 0, end: 4, words: [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.5] }] },
  assets: { voice: 'placeholder.wav', cam: null },
};

// Mode C. Opened with no --props it is an empty card: run `npm run preview -- <slug>` to see a story.
const emptyStory: StoryProps = {
  video: { meta: { locale: 'en-US', brand: { name: 'Your brand', color: '#1f6f5c' } }, people: { a: {} }, scenes: [{ type: 'groups', titles: ['Run npm run preview first'], groups: [{ label: 'One', mood: 'happy' }, { label: 'Two', mood: 'no' }], lines: [{ id: 'a1', say: 'Run {g1}npm run {g2}preview first.' }] }] },
  timeline: { total: 4, beats: [{ id: 'a1', start: 0, end: 4, words: [0, 1, 2, 3] }] },
  assets: { voice: null, fx: null, hello: null, bye: null, logo: null, font: null, mascot: null, object: null },
};

export const Root: React.FC = () => (
  <>
  <Composition
    id="Video"
    component={Video}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={totalFrames(placeholder)}
    defaultProps={placeholder}
    calculateMetadata={({ props }) => ({ durationInFrames: totalFrames(props as Props) })}
  />
  <Composition
    id="Story"
    component={Story}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={storyFrames(emptyStory)}
    defaultProps={emptyStory}
    calculateMetadata={({ props }) => ({ durationInFrames: storyFrames(props), height: props.draft ? 1080 + STRIP : 1080 })}
  />
  </>
);
