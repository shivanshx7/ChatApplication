import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function InboxScreen() {
  return <View style={styles.screen}><Text style={styles.kicker}>MONDAY, NOVEMBER 28</Text><Text style={styles.title}>Messages</Text><Text style={styles.note}>Your conversations will live here.</Text></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.paper, padding: 24, paddingTop: 34 }, kicker: { color: colors.greenDark, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 }, title: { color: colors.ink, fontSize: 34, fontWeight: '800', marginTop: 8 }, note: { color: colors.muted, marginTop: 22, fontSize: 15 } });
