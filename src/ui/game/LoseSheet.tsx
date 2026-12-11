import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/strings';

import { Button } from '../Button';
import { MistakeMark, PlayCircleIcon } from '../icons';
import { fonts, layout } from '../theme';
import { makeStyles } from '../useTheme';

const SLIDE_MS = 260;

/** The bottom sheet over the board once the mistake limit is used up. */
export function LoseSheet({
  mistakes,
  onSecondChance,
  onRestart,
  onNewGame,
}: {
  mistakes: number;
  onSecondChance: () => void;
  onRestart: () => void;
  onNewGame: () => void;
}) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [shown] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(shown, {
      toValue: 1,
      duration: SLIDE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [shown]);

  const translateY = shown.interpolate({ inputRange: [0, 1], outputRange: [480, 0] });

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.scrim, { opacity: shown }]} aria-hidden />
      <Animated.View
        testID="lose-sheet"
        accessibilityViewIsModal
        accessibilityLabel={strings.lose.title(mistakes)}
        style={[
          styles.sheet,
          { paddingBottom: Math.max(32, insets.bottom + 16), transform: [{ translateY }] },
        ]}
      >
        <View style={styles.grabber} aria-hidden />
        <View style={styles.titleRow}>
          <Text style={styles.title} accessibilityRole="header">
            {strings.lose.title(mistakes)}
          </Text>
          <View style={styles.marks} aria-hidden>
            {Array.from({ length: Math.min(mistakes, 5) }, (_, k) => (
              <MistakeMark key={k} />
            ))}
          </View>
        </View>
        <Text style={styles.body}>{strings.lose.body}</Text>
        <View style={styles.buttons}>
          <Button
            testID="lose-second-chance"
            label={strings.lose.secondChance}
            detail={strings.lose.watchAd}
            icon={<PlayCircleIcon />}
            onPress={onSecondChance}
          />
          <Button
            testID="lose-restart"
            variant="secondary"
            label={strings.lose.restart}
            onPress={onRestart}
          />
          <Button
            testID="lose-new-game"
            variant="link"
            label={strings.lose.newGame}
            onPress={onNewGame}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.sheet,
    borderTopWidth: layout.border,
    borderColor: colors.ink,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.rule,
  },
  titleRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.serifSemiBold,
    fontSize: 28,
    lineHeight: 31,
    color: colors.ink,
  },
  marks: { flexDirection: 'row', gap: 6 },
  body: {
    marginTop: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  buttons: { marginTop: 24, gap: 10 },
}));
