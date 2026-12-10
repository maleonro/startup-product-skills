import React from 'react';
import { Composition } from 'remotion';
import { Video, totalFrames } from './Video';
import { FPS } from './theme';
import type { Props } from './types';

// Used only when the studio opens with no --props. Real videos pass videos/<slug>/props.json.
const placeholder: Props = {
  video: {
    meta: { brand: 'Your brand', locale: 'en-US' },
    beats: [{ id: 's01', say: 'Run npm run voice first, then open the studio with --props.', scene: { type: 'statement' } }],
  },
  timeline: { total: 4, beats: [{ id: 's01', start: 0, end: 4, words: [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.5] }] },
  assets: { voice: 'placeholder.wav', cam: null },
};

export const Root: React.FC = () => (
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
);
