import React from 'react';
import { Img, staticFile } from 'remotion';
import type { StoryProps } from './types';
import { at, type } from './text';

/** Your logo (or name) and who the video is for. `plate`: the logo sits on white when the background is your colour. */
export const Header: React.FC<{ props: StoryProps; color: string; dot: string; plate?: boolean }> = ({ props, color, dot, plate }) => {
  const { brand, header } = props.video.meta;
  return (
    <div data-text="header" style={{ ...at(110, 54), ...type(52, color, 500, 1.25), display: 'flex', alignItems: 'center', gap: 18 }}>
      {props.assets.logo ? <Img src={staticFile(props.assets.logo)} style={{ height: plate ? 72 : 62, padding: plate ? '12px 22px' : 0, background: plate ? '#fff' : undefined, borderRadius: 18 }} /> : <span style={{ fontWeight: 700, letterSpacing: '-0.035em' }}>{brand.name}<i style={{ display: 'inline-block', width: '.2em', height: '.2em', borderRadius: 99, background: dot, marginLeft: '.05em' }} /></span>}
      {header && <span>{header}</span>}
    </div>
  );
};
