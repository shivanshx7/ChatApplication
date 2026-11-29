import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors } from '../theme';
import { usePreferences } from '../preferences/PreferencesContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ProfileScreen() {
  const { preferences, updatePreferences } = usePreferences();
  const insets = useSafeAreaInsets();
  return <View style={[styles.screen, { paddingTop: Math.max(insets.top, 30) }]}>
    <Text style={styles.kicker}>MAKE IT YOURS</Text><Text style={styles.title}>Your space<Text style={styles.period}>.</Text></Text><Text style={styles.note}>Small choices for a calmer inbox.</Text>
    <Text style={styles.sectionTitle}>PREFERENCES</Text>
    <View style={styles.card}>
      <View style={styles.setting}><View style={styles.settingCopy}><Text style={styles.settingTitle}>Message reminders</Text><Text style={styles.settingDescription}>Allow Ping to schedule local conversation reminders.</Text></View><Switch value={preferences.notificationsEnabled} onValueChange={(value) => void updatePreferences({ notificationsEnabled: value })} trackColor={{ false: '#CFD6D1', true: colors.green }} thumbColor="#fff" accessibilityLabel="Enable message reminders" /></View>
      <View style={styles.divider} />
      <View style={styles.setting}><View style={styles.settingCopy}><Text style={styles.settingTitle}>Compact conversations</Text><Text style={styles.settingDescription}>Fit more chats on the screen at once.</Text></View><Switch value={preferences.compactRows} onValueChange={(value) => void updatePreferences({ compactRows: value })} trackColor={{ false: '#CFD6D1', true: colors.green }} thumbColor="#fff" accessibilityLabel="Use compact conversation rows" /></View>
    </View>
    <View style={styles.info}><Text style={styles.infoIcon}>✦</Text><View style={styles.infoCopy}><Text style={styles.infoTitle}>Your data stays close</Text><Text style={styles.infoBody}>Your drafts and conversation history are stored on this device.</Text></View></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, padding: 24 }, kicker: { color: colors.greenDark, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800', marginTop: 8 }, period: { color: colors.green }, note: { color: colors.muted, marginTop: 5, fontSize: 14 }, sectionTitle: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.1, marginTop: 34, marginBottom: 10, marginLeft: 4 },
  card: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16 }, setting: { flexDirection: 'row', alignItems: 'center', minHeight: 78, gap: 10 }, settingCopy: { flex: 1 }, settingTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' }, settingDescription: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4 }, divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  info: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.mint, borderRadius: 18, padding: 16, marginTop: 18 }, infoIcon: { color: colors.greenDark, fontSize: 22 }, infoCopy: { flex: 1 }, infoTitle: { color: colors.greenDark, fontSize: 13, fontWeight: '700' }, infoBody: { color: colors.ink, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
