import { Pressable, Text, View } from 'react-native';

import { strings } from '@/strings';

import { BackIcon, PauseIcon, PlayIcon } from '../icons';
import { fonts } from '../theme';
import { makeStyles } from '../useTheme';

/** Back, level with time and mistakes, Pause (Resume while paused). */
export function GameHeader({
  title,
  subtitle,
  paused,
  onBack,
  onPause,
}: {
  title: string;
  subtitle: string;
  paused: boolean;
  onBack: () => void;
  onPause: () => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.header}>
      <Pressable
        testID="header-back"
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={strings.common.back}
        style={styles.button}
        hitSlop={4}
      >
        <BackIcon />
      </Pressable>
      <View style={styles.center} accessible accessibilityRole="header">
        <Text style={styles.title}>{title}</Text>
        <Text testID="header-subtitle" style={styles.subtitle}>
          {subtitle}
        </Text>
      </View>
      <Pressable
        testID="header-pause"
        onPress={onPause}
        accessibilityRole="button"
        accessibilityLabel={paused ? strings.game.resume : strings.game.pause}
        style={styles.button}
        hitSlop={4}
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', gap: 2 },
  title: { fontFamily: fonts.serifSemiBold, fontSize: 18, lineHeight: 22, color: colors.ink },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 16,
    color: colors.graphite,
    fontVariant: ['tabular-nums'],
  },
}));
