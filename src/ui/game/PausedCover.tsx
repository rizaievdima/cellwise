import { Pressable, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/strings';

import { PlayIcon } from '../icons';
import { colors, fonts, layout } from '../theme';

/** Shown in place of the grid while paused. */
export function PausedCover({ detail, onResume }: { detail: string; onResume: () => void }) {
  return (
    <View style={styles.cover} accessibilityRole="summary">
      <Text style={styles.title}>{strings.game.paused}</Text>
      <Text style={styles.detail}>{detail}</Text>
      <Text style={styles.note}>{strings.game.pausedNote}</Text>
      <Pressable
        testID="resume"
        onPress={onResume}
        accessibilityRole="button"
        accessibilityLabel={strings.game.resume}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <PlayIcon color={colors.sheet} />
        <Text style={styles.buttonText}>{strings.game.resume}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { alignItems: 'center', paddingHorizontal: 24 },
  title: { fontFamily: fonts.serifSemiBold, fontSize: 28, lineHeight: 34, color: colors.ink },
  detail: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: colors.graphite,
    fontVariant: ['tabular-nums'],
  },
  note: {
    marginTop: 12,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.graphite,
    textAlign: 'center',
  },
  button: {
    marginTop: 24,
    minWidth: 160,
    height: 54,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: layout.radius,
    backgroundColor: colors.accent,
  },
  pressed: { opacity: 0.85 },
  buttonText: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 20, color: colors.sheet },
});
