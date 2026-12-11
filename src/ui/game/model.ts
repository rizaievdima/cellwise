/**
 * What the game screen shows, computed from the engine state: cell kinds, highlights,
 * remaining digit counts and header text. Pure, so it is tested without rendering.
 */
import { CELLS, boxOf, colOf, rowOf, type GameState } from '@/engine';
import { strings } from '@/strings';

export type CellKind = 'given' | 'entry' | 'error' | 'notes' | 'empty';
export type Highlight = 'none' | 'peer' | 'sameDigit' | 'error' | 'selected';

export interface CellView {
  value: number;
  kind: CellKind;
  /** Pencil notes as a digit mask (bit `d - 1`); 0 unless `kind` is `notes`. */
  notes: number;
  highlight: Highlight;
}

export interface HighlightOptions {
  /** Row, column and box of the selected cell. */
  peers: boolean;
  /** Cells holding the selected cell's digit. */
  sameDigit: boolean;
}

function kindOf(game: GameState, i: number): CellKind {
  const { values, givens, notes } = game.board;
  if (givens[i]) return 'given';
  if (values[i] !== 0) return values[i] === game.solution[i] ? 'entry' : 'error';
  return notes[i] !== 0 ? 'notes' : 'empty';
}

/** One view per cell, index `r * 9 + c`. Later highlights win: peer < same digit < error < selected. */
export function cellViews(
  game: GameState,
  selected: number | null,
  options: HighlightOptions,
): CellView[] {
  const { values, notes } = game.board;
  const selValue = selected === null ? 0 : values[selected];
  return Array.from({ length: CELLS }, (_, i) => {
    const kind = kindOf(game, i);
    let highlight: Highlight = 'none';
    if (selected !== null) {
      const peer =
        rowOf(i) === rowOf(selected) ||
        colOf(i) === colOf(selected) ||
        boxOf(i) === boxOf(selected);
      if (options.peers && peer) highlight = 'peer';
      if (options.sameDigit && selValue !== 0 && values[i] === selValue) highlight = 'sameDigit';
    }
    if (kind === 'error') highlight = 'error';
    if (i === selected) highlight = 'selected';
    return { value: values[i], kind, notes: kind === 'notes' ? notes[i] : 0, highlight };
  });
}

/**
 * How many of each digit are still to place, index 1–9 (index 0 unused). Only givens and
 * correct entries count as placed, so a wrong digit does not use one up.
 */
export function remainingCounts(game: GameState): number[] {
  const left = new Array<number>(10).fill(9);
  left[0] = 0;
  game.board.values.forEach((v, i) => {
    if (v !== 0 && v === game.solution[i]) left[v]--;
  });
  return left;
}

/** `07:42`, or `1:07:42` from an hour on. */
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** `1 of 3 mistakes` with the limit on, `1 mistake` / `2 mistakes` with it off. */
export function mistakesText(mistakes: number, limit: number | null): string {
  if (limit !== null) return strings.game.mistakesOf(mistakes, limit);
  return strings.game.mistakes(mistakes);
}

export function cellLabel(i: number, view: CellView): string {
  const where = strings.game.cell(rowOf(i) + 1, colOf(i) + 1);
  switch (view.kind) {
    case 'given':
    case 'entry':
      return `${where}, ${view.value}`;
    case 'error':
      return `${where}, ${view.value}, ${strings.game.wrong}`;
    case 'notes':
      return `${where}, ${strings.game.cellNotes} ${digitsText(view.notes)}`;
    case 'empty':
      return `${where}, ${strings.game.empty}`;
  }
}

function digitsText(mask: number): string {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << (d - 1))) out.push(d);
  return out.join(' ');
}
