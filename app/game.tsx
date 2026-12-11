import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { payFor } from '@/ads/rewarded';
import { DIFFICULTIES, canUndo, isLocked, isSolved, type Difficulty } from '@/engine';
import { elapsedOf, isOutOfMistakes, mistakeAllowance, useGame } from '@/store/game';
import { useSettings } from '@/store/settings';
import { strings } from '@/strings';
import { Screen } from '@/ui/Screen';
import { ActionsRow } from '@/ui/game/ActionsRow';
import { GameHeader } from '@/ui/game/GameHeader';
import { Grid } from '@/ui/game/Grid';
import { Keypad } from '@/ui/game/Keypad';
import { LoseSheet } from '@/ui/game/LoseSheet';
import { PausedCover } from '@/ui/game/PausedCover';
import { cellViews, formatTime, mistakesText, remainingCounts } from '@/ui/game/model';
import { useMoveFeedback } from '@/ui/game/useMoveFeedback';
import { useAppActive } from '@/ui/useAppActive';
import { useNow } from '@/ui/useNow';

/** Time to see the finished board before the win screen. */
export const WIN_DELAY_MS = 700;

function parseLevel(value: unknown): Difficulty {
  return DIFFICULTIES.includes(value as Difficulty) ? (value as Difficulty) : 'easy';
}

export default function GameScreen() {
  const params = useLocalSearchParams<{ level?: string }>();
  const router = useRouter();

  const session = useGame((s) => s.session);
  const selected = useGame((s) => s.selected);
  const notesMode = useGame((s) => s.notesMode);
  const paused = useGame((s) => s.paused);
  const newGame = useGame((s) => s.newGame);
  const select = useGame((s) => s.select);
  const input = useGame((s) => s.input);
  const eraseSelected = useGame((s) => s.eraseSelected);
  const undoMove = useGame((s) => s.undoMove);
  const toggleNotesMode = useGame((s) => s.toggleNotesMode);
  const hint = useGame((s) => s.hint);
  const pause = useGame((s) => s.pause);
  const resume = useGame((s) => s.resume);
  const restart = useGame((s) => s.restart);
  const secondChance = useGame((s) => s.secondChance);
  const startClock = useGame((s) => s.startClock);
  const stopClock = useGame((s) => s.stopClock);

  const highlightPeers = useSettings((s) => s.highlightPeers);
  const highlightSameDigit = useSettings((s) => s.highlightSameDigit);
  const mistakeLimit = useSettings((s) => s.mistakeLimit);

  // Opened with no game (first launch, deep link): deal one.
  const level = parseLevel(params.level);
  useEffect(() => {
    if (!session) newGame(level);
  }, [session, level, newGame]);

  // The clock runs only while this screen is in front, the app is in the foreground, the
  // player has not paused, the board is unsolved and mistakes are not used up.
  const game = session?.game;
  const lost = !!session && isOutOfMistakes(session, mistakeLimit);
  const focused = useIsFocused();
  const appActive = useAppActive();
  const shouldRun = !!game && focused && appActive && !paused && !lost && !isSolved(game);
  const running = session?.runningSince != null;
  useEffect(() => {
    if (shouldRun && !running) startClock();
    if (!shouldRun && running) stopClock();
  }, [shouldRun, running, startClock, stopClock]);
  useEffect(() => () => useGame.getState().stopClock(), []);

  // A solved board leads to the win screen (5.4 puts the interstitial in between).
  const solved = !!game && isSolved(game);
  useEffect(() => {
    if (!solved || !focused) return;
    const id = setTimeout(() => router.replace('/win'), WIN_DELAY_MS);
    return () => clearTimeout(id);
  }, [solved, focused, router]);

  const views = useMemo(
    () =>
      game
        ? cellViews(game, selected, { peers: highlightPeers, sameDigit: highlightSameDigit })
        : [],
    [game, selected, highlightPeers, highlightSameDigit],
  );
  const remaining = useMemo(() => (game ? remainingCounts(game) : []), [game]);
  const now = useNow(session?.runningSince != null);
  const pulse = useMoveFeedback();

  if (!session || !game) return <Screen />;

  const editable = selected !== null && !solved && !lost && !isLocked(game, selected);
  const time = formatTime(elapsedOf(session, now));
  const allowance = mistakeLimit ? mistakeAllowance(session) : null;
  const subtitle = `${time} · ${mistakesText(game.mistakes, allowance)}`;
  const locked = paused || lost;

  return (
    <Screen
      style={styles.screen}
      overlay={
        lost ? (
          <LoseSheet
            mistakes={game.mistakes}
            onSecondChance={() => void payFor('secondChance', secondChance)}
            onRestart={restart}
            onNewGame={() => newGame(session.level)}
          />
        ) : undefined
      }
    >
      <GameHeader
        title={strings.levels[session.level]}
        subtitle={subtitle}
        paused={paused}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        onPause={paused ? resume : pause}
      />
      <Grid
        views={views}
        onSelect={select}
        pulse={pulse}
        cover={
          paused ? (
            <PausedCover detail={`${strings.levels[session.level]} · ${time}`} onResume={resume} />
          ) : undefined
        }
      />
      <ActionsRow
        disabled={locked}
        canUndo={canUndo(game) && !solved}
        canErase={
          editable && (game.board.values[selected] !== 0 || game.board.notes[selected] !== 0)
        }
        canHint={editable}
        notesMode={notesMode}
        onUndo={undoMove}
        onErase={eraseSelected}
        onToggleNotes={toggleNotesMode}
        onHint={() => void payFor('hint', () => hint())}
      />
      <Keypad remaining={remaining} onDigit={(d) => input(d)} disabled={locked} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 19, paddingTop: 6, paddingBottom: 16, gap: 16 },
});
