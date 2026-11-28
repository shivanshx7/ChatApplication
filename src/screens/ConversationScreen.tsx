import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Conversation'>;

export function ConversationScreen({ route }: Props) {
  return <View style={styles.screen}><Text style={styles.title}>{route.params.name}</Text><Text style={styles.note}>Conversation details are coming together.</Text></View>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.paper, padding: 24 }, title: { color: colors.ink, fontSize: 24, fontWeight: '700' }, note: { color: colors.muted, marginTop: 12 } });
