import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Paper } from './Paper';
import { layout } from './theme';
import { makeStyles } from './useTheme';

/**
 * A full screen on paper, inside the safe area. `style` replaces the default padding.
 * `overlay` (a modal sheet) covers the whole screen and hides the content from screen readers.
 */
export function Screen({
  children,
  style,
  overlay,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  overlay?: ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <Paper />
      <SafeAreaView
        style={[styles.content, style]}
        accessibilityElementsHidden={!!overlay}
        importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'}
      >
        {children}
      </SafeAreaView>
      {overlay}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  root: { flex: 1, backgroundColor: colors.paper },
  content: {
    flex: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: 40,
  },
}));
