import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from './src/theme';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>YOUR LITTLE CORNER OF THE INTERNET</Text>
      <Text style={styles.title}>Ping<Text style={styles.period}>.</Text></Text>
      <Text style={styles.subtitle}>Good conversations, right on time.</Text>
      <View style={styles.preview}><Text style={styles.previewText}>Your messages are on their way.</Text></View>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  eyebrow: { color: colors.greenDark, fontSize: 10, fontWeight: '700', letterSpacing: 1.3 },
  title: { color: colors.ink, fontSize: 54, fontWeight: '800', letterSpacing: -2, marginTop: 12 },
  period: { color: colors.green },
  subtitle: { color: colors.muted, fontSize: 16, marginTop: 4 },
  preview: { backgroundColor: colors.mint, borderRadius: 18, padding: 18, marginTop: 30, alignSelf: 'stretch' },
  previewText: { color: colors.greenDark, fontWeight: '600' },
});
