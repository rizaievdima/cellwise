import { Redirect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useGame, isNewBest } from '@/store/game';
import { strings } from '@/strings';
import { Button } from '@/ui/Button';
import { DottedLeader } from '@/ui/DottedLeader';
import { Screen } from '@/ui/Screen';
import { formatTime } from '@/ui/game/model';
import { fonts } from '@/ui/theme';
import { makeStyles, useTheme } from '@/ui/useTheme';

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.rowLabel}>{label}</Text>
      <DottedLeader />
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/** "New best" in ink-blue, like a rubber stamp: a double border, slightly rotated. */
function Stamp() {
  const styles = useStyles();
  return (
    <View style={styles.stampOuter} accessibilityRole="text">
      <View style={styles.stampInner}>
        <Text style={styles.stampText}>{strings.win.newBest}</Text>
      </View>
    </View>
  );
}

export default function WinScreen() {
  const { type } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const session = useGame((s) => s.session);
  const newGame = useGame((s) => s.newGame);
  const result = session?.result;
  if (!session || !result) return <Redirect href="/" />;

  const level = strings.levels[session.level];
  const previous = result.previousBestMs;

  return (
    <Screen style={styles.screen}>
      <Text style={type.label}>{level}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {strings.win.title}
      </Text>
      <View style={styles.doubleRule} aria-hidden>
        <View style={styles.ruleThick} />
        <View style={styles.ruleThin} />
      </View>
      <View style={styles.rows}>
        <Row label={strings.win.time} value={formatTime(result.timeMs)} />
        <Row label={strings.win.mistakes} value={String(session.game.mistakes)} />
        <Row label={strings.win.hints} value={String(session.hintsUsed)} />
        <Row
          label={strings.win.previousBest}
          value={previous === null ? strings.win.noValue : formatTime(previous)}
        />
      </View>
      {isNewBest(result) ? <Stamp /> : null}
      <View style={styles.spacer} />
      <View style={styles.buttons}>
        <Button
          testID="win-new-game"
          label={strings.win.newGame(level)}
          onPress={() => {
            newGame(session.level);
            router.replace('/game');
          }}
        />
        <Button
          testID="win-home"
          variant="secondary"
          label={strings.win.home}
          onPress={() => router.dismissTo('/')}
        />
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { paddingTop: 24, paddingBottom: 16 },
  title: {
    marginTop: 8,
    fontFamily: fonts.serifSemiBold,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  doubleRule: { marginTop: 20, gap: 3 },
  ruleThick: { height: 2, backgroundColor: colors.ink },
  ruleThin: { height: 1, backgroundColor: colors.ink },
  rows: { marginTop: 28, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  rowLabel: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 20, color: colors.graphite },
  rowValue: {
    fontFamily: fonts.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  stampOuter: {
    marginTop: 40,
    marginRight: 12,
    alignSelf: 'flex-end',
    transform: [{ rotate: '-7deg' }],
    padding: 1,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 6,
  },
  stampInner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 5,
  },
  stampText: {
    fontFamily: fonts.serifBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: colors.accent,
  },
  spacer: { flex: 1 },
  buttons: { gap: 10 },
}));
