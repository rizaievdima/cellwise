import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { strings } from '@/strings';

import { BackIcon } from './icons';
import { useTheme } from './useTheme';

/** Back arrow and page title, as on Stats and Settings. Back falls back to Home. */
export function PageHeader({ title }: { title: string }) {
  const router = useRouter();
  const { type } = useTheme();
  return (
    <View style={styles.header}>
      <Pressable
        testID="page-back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        accessibilityRole="button"
        accessibilityLabel={strings.common.back}
        style={styles.back}
        hitSlop={4}
      >
        <BackIcon />
      </Pressable>
      <Text style={type.title} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: -12 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
