import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { useTheme } from './useTheme';

/** A dotted rule that fills the space between a label and its value. */
export function DottedLeader() {
  const { colors } = useTheme();
  return (
    <View style={styles.leader} aria-hidden>
      <Svg width="100%" height={2}>
        <Line
          x1={1}
          y1={1}
          x2="100%"
          y2={1}
          stroke={colors.leader}
          strokeWidth={1.5}
          strokeDasharray="0.01 3.5"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  leader: { flex: 1, height: 2, marginBottom: 5 },
});
