import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout } from './theme';

export type ButtonVariant = 'primary' | 'secondary' | 'link';

/**
 * Primary: ink-blue fill. Secondary: 1.5 px ink outline. Link: ink-blue text only.
 * `detail` adds a second, smaller line (e.g. "Watch a short ad").
 */
export function Button({
  label,
  detail,
  icon,
  variant = 'primary',
  onPress,
  disabled = false,
  testID,
  accessibilityLabel,
}: {
  label: string;
  detail?: string;
  icon?: ReactNode;
  variant?: ButtonVariant;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
  accessibilityLabel?: string;
}) {
  const height = variant === 'link' ? layout.touchTarget : detail ? 64 : 54;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label}, ${detail}` : label)}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        { height },
        styles[variant],
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.line}>
        {icon}
        <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
      </View>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: layout.radius,
  },
  primary: { backgroundColor: colors.accent },
  secondary: { borderWidth: layout.border, borderColor: colors.ink },
  link: {},
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 16, lineHeight: 20 },
  detail: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.highlightSameDigit,
  },
});

const labelStyles = StyleSheet.create({
  primary: { fontFamily: fonts.sansSemiBold, color: colors.sheet },
  secondary: { fontFamily: fonts.sansMedium, color: colors.ink },
  link: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.accent },
});
