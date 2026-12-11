import { Pressable, Text, View } from 'react-native';

import { strings } from '@/strings';

import { fonts, layout } from '../theme';
import { makeStyles } from '../useTheme';

/** 3×3 digit keys, laid out like a box; each shows how many of its digit are left to place. */
export function Keypad({
  remaining,
  onDigit,
  disabled = false,
}: {
  /** Index 1–9: digits left to place. */
  remaining: readonly number[];
  onDigit: (d: number) => void;
  /** All keys off (paused, game over). */
  disabled?: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.pad}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={styles.row}>
          {[1, 2, 3].map((k) => {
            const d = row * 3 + k;
            const left = remaining[d];
            const done = left === 0;
            const off = done || disabled;
            return (
              <Pressable
                key={d}
                testID={`key-${d}`}
                onPress={() => onDigit(d)}
                disabled={off}
                accessibilityRole="button"
                accessibilityLabel={strings.game.keyLabel(d, left)}
                accessibilityState={{ disabled: off }}
                style={({ pressed }) => [
                  styles.key,
                  done && styles.keyDone,
                  pressed && styles.keyPressed,
                ]}
              >
                <Text style={[styles.digit, done && styles.textDone]}>{d}</Text>
                <Text style={styles.sub}>
                  {done ? strings.game.keyDone : strings.game.keyLeft(left)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  pad: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: {
    flex: 1,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: layout.border,
    borderColor: colors.ink,
    borderRadius: layout.radius,
    backgroundColor: colors.sheet,
  },
  keyDone: { borderColor: colors.rule },
  keyPressed: { backgroundColor: colors.highlightPeers },
  digit: { fontFamily: fonts.serifMedium, fontSize: 26, lineHeight: 30, color: colors.ink },
  textDone: { color: colors.inkMuted },
  sub: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 14, color: colors.graphite },
}));
