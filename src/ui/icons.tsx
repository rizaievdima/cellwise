/** Stroke icons from docs/design, drawn on a 22×22 grid unless noted. */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from './useTheme';

interface IconProps {
  color?: string;
  size?: number;
}

function StrokeIcon({
  color,
  size = 22,
  width = 1.6,
  paths,
}: IconProps & { width?: number; paths: string[] }) {
  const { colors } = useTheme();
  const stroke = color ?? colors.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden>
      {paths.map((d) => (
        <Path
          key={d}
          d={d}
          stroke={stroke}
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
export function PlayGlyph({ color, size = 8 }: IconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 8 8" aria-hidden>
      <Path d="M2 1l5 3-5 3z" fill={color ?? colors.sheet} />
    </Svg>
  );
}

/** Play button in a circle, for rewarded-ad buttons. 18×18. */
export function PlayCircleIcon({ color, size = 18 }: IconProps) {
  const { colors } = useTheme();
  const c = color ?? colors.sheet;
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden>
      <Circle cx={9} cy={9} r={7.5} stroke={c} strokeWidth={1.5} />
      <Path d="M7.5 6l4.5 3-4.5 3z" fill={c} />
    </Svg>
  );
}

/** A struck-out box: one used-up mistake. 40×40 grid. */
export function MistakeMark({ size = 26 }: { size?: number }) {
  const { colors } = useTheme();
  return (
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
}

/** Red-pencil wavy underline for a wrong digit. */
export function WavyLine({ width, color }: { width: number; color?: string }) {
  const { colors } = useTheme();
  const wave = 4;
  const n = Math.max(2, Math.round(width / wave));
  const step = width / n;
  let d = 'M0 2';
  for (let k = 0; k < n; k++) d += ` q${step / 2} ${k % 2 ? 3 : -3} ${step} 0`;
  return (
    <Svg width={width} height={5} viewBox={`0 -0.5 ${width} 5`} aria-hidden>
      <Path
        d={d}
        stroke={color ?? colors.error}
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export const StatsIcon = (props: IconProps) => (
  <StrokeIcon {...props} paths={['M4 18v-6M9 18V5M14 18V9M19 18v-4']} />
);

/** Three sliders; the knobs are filled with paper so the lines stop at them. */
export function SettingsIcon({ color: colorProp, size = 22 }: IconProps) {
  const { colors } = useTheme();
  const color = colorProp ?? colors.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden>
      <Path d="M3 6h16M3 11h16M3 16h16" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      {[
        [8, 6],
        [14, 11],
        [7, 16],
      ].map(([cx, cy]) => (
        <Circle
          key={cx * 100 + cy}
          cx={cx}
          cy={cy}
          r={2}
          fill={colors.paper}
          stroke={color}
          strokeWidth={1.6}
        />
      ))}
    </Svg>
  );
}

export function NoAdsIcon({ color: colorProp, size = 22 }: IconProps) {
  const { colors } = useTheme();
  const color = colorProp ?? colors.accent;
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden>
      <Circle cx={11} cy={11} r={8} stroke={color} strokeWidth={1.6} />
      <Path d="M5.5 5.5l11 11" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Right arrow on a 20×20 grid. */
export function ArrowIcon({ color: colorProp, size = 20 }: IconProps) {
  const { colors } = useTheme();
  const color = colorProp ?? colors.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden>
      <Path
        d="M4 10h12M11 5l5 5-5 5"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** A tiny 3×3 grid with the centre cell selected: the Continue card's mark. 36×36. */
export function MiniGridIcon({ size = 36 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden>
      <Rect x={12.3} y={12.3} width={11.4} height={11.4} fill={colors.highlightSelected} />
      <Rect x={1} y={1} width={34} height={34} stroke={colors.ink} strokeWidth={2} />
      <Path d="M12.3 1v34M23.7 1v34M1 12.3h34M1 23.7h34" stroke={colors.ink} strokeWidth={1} />
    </Svg>
  );
}
