import { memo, useCallback, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';

import { WavyLine } from '../icons';
import { colors, fonts, layout } from '../theme';
import { cellLabel, type CellKind, type CellView, type Highlight } from './model';

/** Fixed lines across the grid: 2 px frame on both sides, two 2 px box lines, six 1 px lines. */
const LINES = 2 * layout.gridThick + 2 * layout.gridThick + 6 * layout.gridThin;
const MAX_SIZE = 520;

/** Cell and grid size for the space available; cells are whole pixels so lines stay crisp. */
export function gridSize(available: number): { cell: number; size: number } {
  const cell = Math.max(1, Math.floor((Math.min(available, MAX_SIZE) - LINES) / 9));
  return { cell, size: cell * 9 + LINES };
}

const BACKGROUND: Record<Highlight, string> = {
  none: colors.sheet,
  peer: colors.highlightPeers,
  sameDigit: colors.highlightSameDigit,
  error: colors.highlightError,
  selected: colors.highlightSelected,
};

interface CellProps {
  i: number;
  value: number;
  kind: CellKind;
  notes: number;
  highlight: Highlight;
  size: number;
  onPress: (i: number) => void;
}

const Cell = memo(function Cell({ i, value, kind, notes, highlight, size, onPress }: CellProps) {
  const view: CellView = { value, kind, notes, highlight };
  const digitSize = Math.round(size * 0.59);
  return (
    <Pressable
      testID={`cell-${i}`}
      onPress={() => onPress(i)}
      accessibilityRole="button"
      accessibilityLabel={cellLabel(i, view)}
      accessibilityState={{ selected: highlight === 'selected' }}
      style={[styles.cell, { width: size, height: size, backgroundColor: BACKGROUND[highlight] }]}
    >
      {kind === 'given' || kind === 'entry' || kind === 'error' ? (
        <Text
          style={[
            styles.digit,
            { fontSize: digitSize, lineHeight: Math.round(digitSize * 1.15) },
            kind === 'given' && styles.given,
            kind === 'entry' && styles.entry,
            kind === 'error' && styles.error,
          ]}
        >
          {value}
        </Text>
      ) : null}
      {kind === 'error' ? (
        <View style={[styles.underline, { bottom: Math.round(size * 0.1) }]}>
          <WavyLine width={Math.round(size * 0.42)} />
        </View>
      ) : null}
      {kind === 'notes' ? <Notes mask={notes} size={size} /> : null}
    </Pressable>
  );
});

function Notes({ mask, size }: { mask: number; size: number }) {
  const slot = (size - 4) / 3;
  const fontSize = Math.max(8, Math.round(size * 0.27));
  return (
    <View style={styles.notes}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
        <Text
          key={d}
          style={[styles.note, { width: slot, height: slot, lineHeight: slot, fontSize }]}
        >
          {mask & (1 << (d - 1)) ? d : ''}
        </Text>
      ))}
    </View>
  );
}

const THREE = [0, 1, 2];

/**
 * The 9×9 grid: boxes framed by 2 px ink lines, cells split by 1 px rule lines. It takes the
 * largest square that fits the space it is given. With `cover`, a blank sheet of the same size
 * shows the cover instead, and no cell is rendered (pause hides the board).
 */
export function Grid({
  views,
  onSelect,
  cover,
}: {
  views: readonly CellView[];
  onSelect: (i: number) => void;
  cover?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const [space, setSpace] = useState(() => width - 2 * 19);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSpace(Math.min(w, h));
  }, []);
  const { cell, size } = gridSize(space);

  if (cover) {
    return (
      <View style={styles.area} onLayout={onLayout}>
        <View style={[styles.cover, { width: size, height: size }]}>{cover}</View>
      </View>
    );
  }

  return (
    <View style={styles.area} onLayout={onLayout}>
      <View style={[styles.frame, { width: size, height: size }]}>
        {THREE.map((band) => (
          <View key={band} style={styles.band}>
            {THREE.map((stack) => (
              <View key={stack} style={styles.box}>
                {THREE.map((r) => (
                  <View key={r} style={styles.boxRow}>
                    {THREE.map((c) => {
                      const i = (band * 3 + r) * 9 + stack * 3 + c;
                      const v = views[i];
                      return (
                        <Cell
                          key={i}
                          i={i}
                          value={v.value}
                          kind={v.kind}
                          notes={v.notes}
                          highlight={v.highlight}
                          size={cell}
                          onPress={onSelect}
                        />
                      );
                    })}
                  </View>
                ))}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    backgroundColor: colors.ink,
    padding: layout.gridThick,
    gap: layout.gridThick,
  },
  cover: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.gridThick,
    borderColor: colors.ink,
    backgroundColor: colors.sheet,
  },
  band: { flexDirection: 'row', gap: layout.gridThick },
  box: { backgroundColor: colors.rule, gap: layout.gridThin },
  boxRow: { flexDirection: 'row', gap: layout.gridThin },
  cell: { alignItems: 'center', justifyContent: 'center' },
  digit: { textAlign: 'center', includeFontPadding: false },
  given: { fontFamily: fonts.serifSemiBold, color: colors.ink },
  entry: { fontFamily: fonts.serif, color: colors.accent },
  error: { fontFamily: fonts.serif, color: colors.error },
  underline: { position: 'absolute', alignSelf: 'center' },
  notes: { width: '100%', height: '100%', padding: 2, flexDirection: 'row', flexWrap: 'wrap' },
  note: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    color: colors.graphite,
    includeFontPadding: false,
  },
});
