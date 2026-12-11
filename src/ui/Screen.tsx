import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Paper } from './Paper';
import { colors, layout } from './theme';

/** A full screen on paper, inside the safe area. `style` replaces the default padding. */
export function Screen({
  children,
  style,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={styles.root}>
      <Paper />
      <SafeAreaView style={[styles.content, style]}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: {
    flex: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: 40,
  },
});
