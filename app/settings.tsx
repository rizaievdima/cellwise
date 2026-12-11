import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { useSettings, type BooleanSetting, type ThemePreference } from '@/store/settings';
import { strings } from '@/strings';
import { PageHeader } from '@/ui/PageHeader';
import { Screen } from '@/ui/Screen';
import { fonts, layout } from '@/ui/theme';
import { makeStyles, useTheme } from '@/ui/useTheme';

const toggles: { key: BooleanSetting; label: string }[] = [
  { key: 'mistakeLimit', label: strings.settings.mistakeLimit },
  { key: 'highlightPeers', label: strings.settings.highlightPeers },
  { key: 'highlightSameDigit', label: strings.settings.highlightSameDigit },
  { key: 'sounds', label: strings.settings.sounds },
  { key: 'haptics', label: strings.settings.haptics },
];

const themes: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: strings.settings.themeLight },
  { value: 'dark', label: strings.settings.themeDark },
  { value: 'system', label: strings.settings.themeSystem },
];

/** Not wired yet: purchases are 5.6, the consent form 5.1, the policy URL waits on 0.5. */
const comingSoon = (title: string) => () => Alert.alert(title, strings.common.comingSoon);

/** Paper switch: an accent pill with a light knob when on, an ink outline when off. */
function SwitchMark({ on }: { on: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.switch, on ? styles.switchOn : styles.switchOff]} aria-hidden>
      <View style={on ? styles.knobOn : styles.knobOff} />
    </View>
  );
}

function ToggleRow({ setting, label }: { setting: BooleanSetting; label: string }) {
  const styles = useStyles();
  const value = useSettings((s) => s[setting]);
  const toggle = useSettings((s) => s.toggle);
  return (
    <Pressable
      testID={`setting-${setting}`}
      onPress={() => toggle(setting)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      <SwitchMark on={value} />
    </Pressable>
  );
}

function ThemePicker() {
  const styles = useStyles();
  const theme = useSettings((s) => s.theme);
  const setTheme = useSettings((s) => s.setTheme);
  return (
    <View style={styles.themeRow}>
      <Text style={styles.rowLabel}>{strings.settings.theme}</Text>
      <View style={styles.segments} accessibilityRole="radiogroup">
        {themes.map(({ value, label }, k) => {
          const selected = value === theme;
          return (
            <Pressable
              key={value}
              testID={`theme-${value}`}
              onPress={() => setTheme(value)}
              accessibilityRole="radio"
              accessibilityLabel={`${strings.settings.theme}: ${label}`}
              accessibilityState={{ checked: selected }}
              style={[
                styles.segment,
                k > 0 && styles.segmentDivider,
                selected && styles.segmentSelected,
              ]}
            >
              <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function LinkRow({
  label,
  onPress,
  testID,
}: {
  label: string;
  onPress: () => void;
  testID: string;
}) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.rowLabel}>{label}</Text>
    </Pressable>
  );
}

function Section({ title }: { title: string }) {
  const { type } = useTheme();
  const styles = useStyles();
  return (
    <Text style={[type.label, styles.section]} accessibilityRole="header">
      {title}
    </Text>
  );
}

export default function SettingsScreen() {
  const styles = useStyles();
  return (
    <Screen style={styles.screen}>
      <PageHeader title={strings.screens.settings} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Section title={strings.settings.sectionGame} />
        {toggles.map(({ key, label }) => (
          <ToggleRow key={key} setting={key} label={label} />
        ))}

        <Section title={strings.settings.sectionAppearance} />
        <ThemePicker />

        <Section title={strings.settings.sectionPurchases} />
        <LinkRow
          testID="setting-remove-ads"
          label={strings.settings.removeAds}
          onPress={comingSoon(strings.settings.removeAds)}
        />
        <LinkRow
          testID="setting-restore"
          label={strings.settings.restorePurchases}
          onPress={comingSoon(strings.settings.restorePurchases)}
        />

        <Section title={strings.settings.sectionPrivacy} />
        <LinkRow
          testID="setting-ad-privacy"
          label={strings.settings.adPrivacy}
          onPress={comingSoon(strings.settings.adPrivacy)}
        />
        <LinkRow
          testID="setting-privacy-policy"
          label={strings.settings.privacyPolicy}
          onPress={comingSoon(strings.settings.privacyPolicy)}
        />
      </ScrollView>
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { paddingTop: 6, paddingBottom: 0 },
  content: { paddingBottom: 32 },
  section: { marginTop: 16, marginBottom: 4 },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  pressed: { backgroundColor: colors.highlightPeers },
  rowLabel: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
  switch: { width: 44, height: 26, borderRadius: 13, padding: 3, flexDirection: 'row' },
  switchOn: { backgroundColor: colors.accent, justifyContent: 'flex-end' },
  switchOff: {
    borderWidth: layout.border,
    borderColor: colors.ink,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  knobOn: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.sheet },
  knobOff: { width: 17, height: 17, borderRadius: 9, backgroundColor: colors.ink },
  themeRow: {
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  segments: {
    flexDirection: 'row',
    borderWidth: layout.border,
    borderColor: colors.ink,
    borderRadius: layout.radius,
    overflow: 'hidden',
  },
  segment: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  segmentDivider: { borderLeftWidth: layout.border, borderLeftColor: colors.ink },
  segmentSelected: { backgroundColor: colors.ink },
  segmentText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.ink },
  segmentTextSelected: { fontFamily: fonts.sansSemiBold, color: colors.sheet },
}));
