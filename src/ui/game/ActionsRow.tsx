import type { ComponentType } from 'react';
import { Pressable, Text, View } from 'react-native';

import { strings } from '@/strings';

import { EraseIcon, HintIcon, NotesIcon, PlayGlyph, UndoIcon } from '../icons';
import { fonts, layout } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

interface ActionProps {
  label: string;
  accessibilityLabel?: string;
  Icon: ComponentType<{ color?: string }>;
  onPress: () => void;
  disabled?: boolean;
  /** For a toggle: on or off. */
  active?: boolean;
  /** A small "watch an ad" badge on the icon. */
  rewarded?: boolean;
  testID: string;
}

function Action({
  label,
  accessibilityLabel,
  Icon,
  onPress,
  disabled = false,
  active,
  rewarded = false,
  testID,
}: ActionProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const color = disabled ? colors.inkMuted : active ? colors.accent : colors.ink;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={active === undefined ? 'button' : 'switch'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, checked: active }}
      style={({ pressed }) => [styles.action, active && styles.active, pressed && styles.pressed]}
    >
      <View>
        <Icon color={color} />
        {rewarded ? (
          <View style={[styles.badge, disabled && styles.badgeDisabled]}>
            <PlayGlyph />
          </View>
        ) : null}
      </View>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

export interface ActionsRowProps {
  /** All actions off (paused, game over). */
  disabled?: boolean;
  canUndo: boolean;
  canErase: boolean;
  canHint: boolean;
  notesMode: boolean;
  onUndo: () => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onHint: () => void;
}

/** Undo, Erase, Notes (toggle), Hint (rewarded). */
export function ActionsRow({ disabled = false, ...props }: ActionsRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Action
        testID="action-undo"
        label={strings.game.undo}
        Icon={UndoIcon}
        onPress={props.onUndo}
        disabled={disabled || !props.canUndo}
      />
      <Action
        testID="action-erase"
        label={strings.game.erase}
        Icon={EraseIcon}
        onPress={props.onErase}
        disabled={disabled || !props.canErase}
      />
      <Action
        testID="action-notes"
        label={strings.game.notes}
        Icon={NotesIcon}
        onPress={props.onToggleNotes}
        disabled={disabled}
        active={props.notesMode}
      />
      <Action
        testID="action-hint"
        label={strings.game.hint}
        accessibilityLabel={strings.game.hintLabel}
        Icon={HintIcon}
        onPress={props.onHint}
        disabled={disabled || !props.canHint}
        rewarded
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', gap: 8 },
  action: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: layout.radius,
  },
  active: { backgroundColor: colors.highlightSameDigit },
  pressed: { backgroundColor: colors.highlightPeers },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16 },
  badge: {
    position: 'absolute',
    right: -11,
    top: -5,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDisabled: { backgroundColor: colors.inkMuted },
}));
