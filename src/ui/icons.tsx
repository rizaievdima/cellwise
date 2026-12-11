/** Stroke icons from docs/design, drawn on a 22×22 grid unless noted. */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from './theme';

interface IconProps {
  color?: string;
  size?: number;
}

function StrokeIcon({
  color = colors.ink,
  size = 22,
  width = 1.6,
  paths,
}: IconProps & { width?: number; paths: string[] }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden>
      {paths.map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

export const BackIcon = (props: IconProps) => (
  <StrokeIcon {...props} width={1.8} paths={['M14 5l-6 6 6 6']} />
);

export const PauseIcon = (props: IconProps) => (
  <StrokeIcon {...props} width={2} paths={['M8 5v12M14 5v12']} />
);

export const PlayIcon = (props: IconProps) => (
  <StrokeIcon {...props} width={1.8} paths={['M8 5l9 6-9 6z']} />
);

export const UndoIcon = (props: IconProps) => (
  <StrokeIcon {...props} paths={['M8 5L4 9l4 4', 'M4 9h9a5 5 0 0 1 0 10h-3']} />
);

export const EraseIcon = (props: IconProps) => (
  <StrokeIcon {...props} paths={['M4 14l8-8 5 5-8 8H6z', 'M10 19h9']} />
);

export const NotesIcon = (props: IconProps) => (
  <StrokeIcon {...props} paths={['M4 18l1-4L15 4l3 3L8 17z', 'M13 6l3 3']} />
);

export const HintIcon = (props: IconProps) => (
  <StrokeIcon
    {...props}
    paths={[
      'M8.5 16h5M9.5 19h3',
      'M11 3a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5V16h5v-1.5c0-.6.2-1.1.7-1.5A5.5 5.5 0 0 0 11 3z',
    ]}
  />
);

/** Small filled triangle: "watch an ad" badge. 8×8. */
export const PlayGlyph = ({ color = colors.sheet, size = 8 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 8 8" aria-hidden>
    <Path d="M2 1l5 3-5 3z" fill={color} />
  </Svg>
);

/** Play button in a circle, for rewarded-ad buttons. 18×18. */
export const PlayCircleIcon = ({ color = colors.sheet, size = 18 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden>
    <Circle cx={9} cy={9} r={7.5} stroke={color} strokeWidth={1.5} />
    <Path d="M7.5 6l4.5 3-4.5 3z" fill={color} />
  </Svg>
);

/** A struck-out box: one used-up mistake. 40×40 grid. */
export const MistakeMark = ({ size = 26 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
    <Rect x={1.5} y={1.5} width={37} height={37} stroke={colors.ink} strokeWidth={2} />
    <Path
      d="M11 11l18 18M29 11L11 29"
      stroke={colors.error}
      strokeWidth={3}
      strokeLinecap="round"
    />
  </Svg>
);

/** Red-pencil wavy underline for a wrong digit. */
export function WavyLine({ width, color = colors.error }: { width: number; color?: string }) {
  const wave = 4;
  const n = Math.max(2, Math.round(width / wave));
  const step = width / n;
  let d = 'M0 2';
  for (let k = 0; k < n; k++) d += ` q${step / 2} ${k % 2 ? 3 : -3} ${step} 0`;
  return (
    <Svg width={width} height={5} viewBox={`0 -0.5 ${width} 5`} aria-hidden>
      <Path d={d} stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}
