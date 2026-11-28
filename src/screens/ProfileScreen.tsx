import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function ProfileScreen() {
  return <View style={styles.screen}><Text style={styles.title}>Your space</Text><Text style={styles.note}>A few little things about Ping.</Text></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.paper, padding: 24, paddingTop: 34 }, title: { color: colors.ink, fontSize: 32, fontWeight: '800' }, note: { color: colors.muted, marginTop: 12, fontSize: 15 } });
