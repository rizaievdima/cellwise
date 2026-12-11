import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BannerSlot } from '@/ads/BannerSlot';
import { DIFFICULTIES, type Difficulty } from '@/engine';
import { useGame } from '@/store/game';
import { averageMs, useStats, winRate } from '@/store/stats';
import { strings } from '@/strings';
import { PageHeader } from '@/ui/PageHeader';
import { Screen } from '@/ui/Screen';
import { formatTime } from '@/ui/game/model';
import { fonts } from '@/ui/theme';
import { makeStyles, useTheme } from '@/ui/useTheme';

function LevelTabs({
  value,
  onChange,
}: {
  value: Difficulty;
  onChange: (level: Difficulty) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.tabs} accessibilityRole="tablist" accessibilityLabel={strings.stats.levels}>
      {DIFFICULTIES.map((level) => {
        const selected = level === value;
        return (
          <Pressable
            key={level}
            testID={`stats-tab-${level}`}
            onPress={() => onChange(level)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
              {strings.levels[level]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Stat({ label, value, extra }: { label: string; value: string; extra?: string }) {
  const { type } = useTheme();
  const styles = useStyles();
  return (
    <View
      style={styles.stat}
      accessible
      accessibilityLabel={`${label}: ${value}${extra ? `, ${extra}` : ''}`}
    >
      <Text style={[type.label, styles.label]}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        {extra ? <Text style={type.body}>{extra}</Text> : null}
      </View>
    </View>
  );
}

const time = (ms: number | null) => (ms === null ? strings.stats.noValue : formatTime(ms));

export default function StatsScreen() {
  const styles = useStyles();
  // Open on the level of the current (or last) game.
  const [level, setLevel] = useState<Difficulty>(() => useGame.getState().session?.level ?? 'easy');
  const stats = useStats((s) => s.levels[level]);
  const rate = winRate(stats);

  return (
    <Screen style={styles.screen}>
      <PageHeader title={strings.screens.stats} />
      <LevelTabs value={level} onChange={setLevel} />
      <View style={styles.grid}>
        <View style={styles.row}>
          <Stat label={strings.stats.played} value={String(stats.played)} />
          <Stat
            label={strings.stats.won}
            value={String(stats.won)}
            extra={rate === null ? undefined : `${rate}%`}
          />
        </View>
        <View style={styles.row}>
          <Stat label={strings.stats.bestTime} value={time(stats.bestMs)} />
          <Stat label={strings.stats.averageTime} value={time(averageMs(stats))} />
        </View>
        <View style={styles.row}>
          <Stat label={strings.stats.currentStreak} value={String(stats.currentStreak)} />
          <Stat label={strings.stats.bestStreak} value={String(stats.bestStreak)} />
        </View>
      </View>
      <View style={styles.spacer} />
      <BannerSlot />
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { paddingTop: 6, paddingBottom: 16 },
  tabs: {
    marginTop: 16,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  tab: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -1,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabSelected: { borderBottomColor: colors.ink },
  tabText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.graphite },
  tabTextSelected: { fontFamily: fonts.sansSemiBold, color: colors.ink },
  grid: { marginTop: 8 },
  row: { flexDirection: 'row', gap: 24 },
  stat: {
    flex: 1,
    paddingVertical: 18,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  label: { letterSpacing: 0.96 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  value: {
    fontFamily: fonts.serifSemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  spacer: { flex: 1 },
}));
