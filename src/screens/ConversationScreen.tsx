import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Message, sendDemoMessage, starterMessages } from '../data/messages';
import { loadConversationMessages, loadDraft, saveConversationMessages, saveDraft, saveLastOpenedConversation } from '../data/storage';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Conversation'>;

export function ConversationScreen({ route }: Props) {
  const { name, email, company, avatarIndex } = route.params;
  const [messages, setMessages] = useState<Message[]>(starterMessages);
  const [draft, setDraft] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const list = useRef<FlatList<Message>>(null);

  useEffect(() => {
    let active = true;
    setHydrated(false);
    void Promise.all([loadConversationMessages(route.params.conversationId), loadDraft(route.params.conversationId)])
      .then(([saved, savedDraft]) => { if (active) { setMessages(saved ?? starterMessages); setDraft(savedDraft); } })
      .catch(() => { if (active) { setMessages(starterMessages); setDraft(''); } })
      .finally(() => { if (active) setHydrated(true); });
    void saveLastOpenedConversation(route.params.conversationId).catch(() => undefined);
    return () => { active = false; };
  }, [route.params.conversationId]);
  useEffect(() => { if (hydrated) void saveConversationMessages(route.params.conversationId, messages).catch(() => undefined); }, [hydrated, messages, route.params.conversationId]);
  useEffect(() => { if (hydrated) void saveDraft(route.params.conversationId, draft).catch(() => undefined); }, [draft, hydrated, route.params.conversationId]);
  useEffect(() => { if (messages.length > starterMessages.length) list.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  const deliver = async (message: Message) => {
    setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'sending' } : item));
    try {
      await sendDemoMessage(message.body, route.params.conversationId);
      setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'sent', time: clockTime() } : item));
    } catch {
      setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'failed' } : item));
    }
  };

  const submit = () => {
    const body = draft.trim();
    if (!body) return;
    const message: Message = { id: `${Date.now()}`, body, outgoing: true, time: clockTime(), status: 'sending' };
    setMessages((current) => [...current, message]); setDraft(''); void deliver(message);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.outgoing ? styles.outgoingRow : styles.incomingRow]}>
      <View style={[styles.bubble, item.outgoing ? styles.outgoingBubble : styles.incomingBubble]}>
        <Text style={[styles.messageText, item.outgoing && styles.outgoingText]}>{item.body}</Text>
        <View style={styles.messageMeta}><Text style={[styles.messageTime, item.outgoing && styles.outgoingMeta]}>{item.time}</Text>{item.outgoing && <Text style={[styles.status, item.status === 'failed' && styles.failed]}>{item.status === 'sending' ? 'Sending…' : item.status === 'sent' ? 'Sent' : 'Failed'}</Text>}</View>
        {item.status === 'failed' && <Pressable accessibilityRole="button" onPress={() => void deliver(item)} style={styles.retryMessage}><Text style={styles.retryText}>Tap to retry</Text></Pressable>}
      </View>
    </View>
  );

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}>
    <View style={styles.contactStrip}><Avatar name={name} size={40} index={avatarIndex} /><View style={styles.contactCopy}><Text style={styles.contactName}>{name}</Text><Text style={styles.contactStatus}>A little while ago</Text></View><Text style={styles.company}>{company ?? email ?? 'Ping friend'}</Text></View>
    <FlatList ref={list} data={messages} keyExtractor={(item) => item.id} renderItem={renderMessage} contentContainerStyle={styles.thread} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })} />
    <View style={styles.composer}><TextInput value={draft} onChangeText={setDraft} placeholder="Write a message…" placeholderTextColor={colors.muted} style={styles.input} multiline maxLength={1000} accessibilityLabel="Write a message" /><Pressable accessibilityRole="button" accessibilityLabel="Send message" onPress={submit} disabled={!draft.trim()} style={[styles.send, !draft.trim() && styles.sendDisabled]}><Text style={styles.sendLabel}>↑</Text></Pressable></View>
  </KeyboardAvoidingView>;
}

function clockTime() { return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  contactStrip: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#fff', borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth },
  contactCopy: { flex: 1 }, contactName: { color: colors.ink, fontSize: 14, fontWeight: '700' }, contactStatus: { color: colors.greenDark, fontSize: 11, marginTop: 2 }, company: { color: colors.muted, fontSize: 10, maxWidth: 100 },
  thread: { padding: 16, paddingBottom: 22, gap: 12 }, messageRow: { width: '100%', flexDirection: 'row' }, outgoingRow: { justifyContent: 'flex-end' }, incomingRow: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: 19, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7 }, incomingBubble: { backgroundColor: '#fff', borderBottomLeftRadius: 6 }, outgoingBubble: { backgroundColor: colors.greenDark, borderBottomRightRadius: 6 },
  messageText: { color: colors.ink, fontSize: 15, lineHeight: 21 }, outgoingText: { color: '#fff' }, messageMeta: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 5 }, messageTime: { color: colors.muted, fontSize: 10 }, outgoingMeta: { color: '#D1EEE2' }, status: { color: '#D1EEE2', fontSize: 10 }, failed: { color: '#FFD1C8', fontWeight: '700' }, retryMessage: { paddingTop: 5, alignSelf: 'flex-end' }, retryText: { color: colors.coral, fontSize: 11, fontWeight: '700' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, backgroundColor: '#fff', paddingHorizontal: 14, paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 18 : 10, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth }, input: { flex: 1, maxHeight: 110, minHeight: 42, borderRadius: 20, backgroundColor: colors.paper, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 10, color: colors.ink, fontSize: 15 }, send: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.greenDark, alignItems: 'center', justifyContent: 'center' }, sendDisabled: { opacity: 0.42 }, sendLabel: { color: '#fff', fontSize: 24, lineHeight: 28, fontWeight: '700' },
});
