import { useRouter } from 'expo-router';
import type { ComponentType } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { BannerSlot } from '@/ads/BannerSlot';
import { DIFFICULTIES, isSolved, type Difficulty } from '@/engine';
import { elapsedOf, mistakeAllowance, useGame } from '@/store/game';
import { useSettings } from '@/store/settings';
import { strings } from '@/strings';
import { Screen } from '@/ui/Screen';
import { formatTime, mistakesText } from '@/ui/game/model';
import { ArrowIcon, MiniGridIcon, NoAdsIcon, SettingsIcon, StatsIcon } from '@/ui/icons';
import { fonts, layout } from '@/ui/theme';
import { makeStyles, useTheme } from '@/ui/useTheme';

function ContinueCard({ detail, onPress }: { detail: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      testID="home-continue"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${strings.home.continue}, ${detail}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <MiniGridIcon />
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{strings.home.continue}</Text>
        <Text style={styles.cardDetail}>{detail}</Text>
      </View>
      <ArrowIcon />
    </Pressable>
  );
}

/** Four squares, filled up to the level: a quick read of difficulty. */
function LevelMarks({ level }: { level: Difficulty }) {
  const styles = useStyles();
  const filled = DIFFICULTIES.indexOf(level) + 1;
  return (
    <View style={styles.marks} aria-hidden>
      {DIFFICULTIES.map((d, k) => (
        <View key={d} style={[styles.mark, k < filled && styles.markFilled]} />
      ))}
    </View>
  );
}

function MenuButton({
  label,
  Icon,
  onPress,
  accent = false,
  testID,
}: {
  label: string;
  Icon: ComponentType<{ color?: string }>;
  onPress: () => void;
  accent?: boolean;
  testID: string;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const color = accent ? colors.accent : colors.ink;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.menuButton,
        { borderColor: color },
        pressed && styles.pressed,
      ]}
    >
      <Icon color={color} />
      <Text style={[styles.menuLabel, { color }, accent && styles.menuLabelAccent]}>{label}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { type } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const session = useGame((s) => s.session);
  const newGame = useGame((s) => s.newGame);
  const mistakeLimit = useSettings((s) => s.mistakeLimit);

  const unfinished = session && !isSolved(session.game) ? session : null;

  const startLevel = (level: Difficulty) => {
    const go = () => {
      newGame(level);
      router.push('/game');
    };
    if (!unfinished) return go();
    Alert.alert(
      strings.home.replaceTitle,
      strings.home.replaceBody(strings.levels[unfinished.level]),
      [
        { text: strings.home.cancel, style: 'cancel' },
        { text: strings.home.newGame, onPress: go },
      ],
    );
  };

  return (
    <Screen style={styles.screen}>
      <Text style={styles.title} accessibilityRole="header">
        {strings.appName}
      </Text>
      <Text style={[type.body, styles.tagline]}>{strings.tagline}</Text>
      <View style={styles.doubleRule} aria-hidden>
        <View style={styles.ruleThick} />
        <View style={styles.ruleThin} />
      </View>

      {unfinished ? (
        <ContinueCard
          detail={[
            strings.levels[unfinished.level],
            formatTime(elapsedOf(unfinished)),
            mistakesText(
              unfinished.game.mistakes,
              mistakeLimit ? mistakeAllowance(unfinished) : null,
            ),
          ].join(' · ')}
          onPress={() => router.push('/game')}
        />
      ) : null}

      <Text style={[type.label, styles.sectionLabel]} accessibilityRole="header">
        {strings.home.newGame}
      </Text>
      <View style={styles.levels}>
        {DIFFICULTIES.map((level) => (
          <Pressable
            key={level}
            testID={`home-level-${level}`}
            onPress={() => startLevel(level)}
            accessibilityRole="button"
            accessibilityLabel={`${strings.home.newGame}: ${strings.levels[level]}, ${strings.levelNotes[level]}`}
            style={({ pressed }) => [styles.level, pressed && styles.levelPressed]}
          >
            <View style={styles.levelText}>
              <Text style={type.item}>{strings.levels[level]}</Text>
              <Text style={type.caption}>{strings.levelNotes[level]}</Text>
            </View>
            <LevelMarks level={level} />
          </Pressable>
        ))}
      </View>

      <View style={styles.spacer} />
      <View style={styles.menu}>
        <MenuButton
          testID="home-stats"
          label={strings.home.stats}
          Icon={StatsIcon}
          onPress={() => router.push('/stats')}
        />
        <MenuButton
          testID="home-settings"
          label={strings.home.settings}
          Icon={SettingsIcon}
          onPress={() => router.push('/settings')}
        />
        <MenuButton
          testID="home-remove-ads"
          label={strings.home.removeAds}
          Icon={NoAdsIcon}
          accent
          onPress={() => Alert.alert(strings.home.removeAds, strings.common.comingSoon)}
        />
      </View>
      <BannerSlot />
    </Screen>
  );
}

const useStyles = makeStyles((colors, type) => ({
  screen: { paddingTop: 16, paddingBottom: 16 },
  title: { ...type.display, letterSpacing: -0.4, lineHeight: 44 },
  tagline: { marginTop: 6 },
  doubleRule: { marginTop: 16, gap: 3 },
  ruleThick: { height: 2, backgroundColor: colors.ink },
  ruleThin: { height: 1, backgroundColor: colors.ink },
  card: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: layout.border,
    borderColor: colors.ink,
    borderRadius: layout.radius,
    backgroundColor: colors.sheet,
  },
  pressed: { backgroundColor: colors.highlightPeers },
  cardText: { flex: 1, gap: 2 },
  cardTitle: { fontFamily: fonts.serifSemiBold, fontSize: 20, lineHeight: 26, color: colors.ink },
  cardDetail: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.graphite,
    fontVariant: ['tabular-nums'],
  },
  sectionLabel: { marginTop: 28, marginBottom: 8 },
  levels: { borderTopWidth: 1, borderTopColor: colors.rule },
  level: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  levelPressed: { backgroundColor: colors.highlightPeers },
  levelText: { gap: 2 },
  marks: { flexDirection: 'row', gap: 4 },
  mark: { width: 8, height: 8, borderWidth: layout.border, borderColor: colors.ink },
  markFilled: { backgroundColor: colors.ink },
  spacer: { flex: 1, minHeight: 24 },
  menu: { flexDirection: 'row', gap: 8 },
  menuButton: {
    flex: 1,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: layout.border,
    borderRadius: layout.radius,
  },
  menuLabel: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 16 },
  menuLabelAccent: { fontFamily: fonts.sansSemiBold },
}));
