import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { colors } from './theme';

/** The paper background: flat colour with a faint dot grain (5 px grid), as in the mockups. */
export function Paper() {
  return (
    <Svg style={[StyleSheet.absoluteFill, { backgroundColor: colors.paper }]} aria-hidden>
      <Defs>
        <Pattern id="grain" width={5} height={5} patternUnits="userSpaceOnUse">
          <Circle cx={2.5} cy={2.5} r={1} fill={colors.grain} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#grain)" />
    </Svg>
  );
}
