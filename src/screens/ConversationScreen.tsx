import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '../components/Avatar';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Conversation'>;

export function ConversationScreen({ route }: Props) {
  const { name, email, company, avatarIndex } = route.params;
  return <View style={styles.screen}>
    <View style={styles.card}>
      <Avatar name={name} size={84} index={avatarIndex} />
      <Text style={styles.title}>{name}</Text>
      <Text style={styles.subtitle}>{email ?? 'A friend on Ping'}</Text>
      <View style={styles.tag}><Text style={styles.tagText}>{company ?? 'Your contact'}</Text></View>
      <Text style={styles.note}>A little space for the conversations that make your day.</Text>
    </View>
    <View style={styles.tip}><Text style={styles.tipTitle}>A note about this demo</Text><Text style={styles.tipBody}>Contact details are loaded from a sample service. Messages stay on this device while you explore Ping.</Text></View>
    <Pressable accessibilityRole="button" style={styles.button}><Text style={styles.buttonText}>Start a conversation</Text></Pressable>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 24, alignItems: 'center', padding: 26 },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 16, textAlign: 'center' },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 5 },
  tag: { backgroundColor: colors.mint, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, marginTop: 15 },
  tagText: { color: colors.greenDark, fontSize: 12, fontWeight: '700' },
  note: { color: colors.muted, lineHeight: 21, textAlign: 'center', marginTop: 16 },
  tip: { backgroundColor: '#fff', borderRadius: 18, padding: 18, marginTop: 16 },
  tipTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  tipBody: { color: colors.muted, lineHeight: 20, fontSize: 13, marginTop: 6 },
  button: { backgroundColor: colors.greenDark, padding: 16, borderRadius: 99, alignItems: 'center', marginTop: 'auto' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
