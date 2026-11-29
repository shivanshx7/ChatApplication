import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, FlatList, Image, KeyboardAvoidingView, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../components/Avatar';
import { Message, starterMessages } from '../data/messages';
import { messageRepository } from '../data/repositories';
import { loadConversationMessages, loadDraft, saveConversationMessages, saveDraft, saveLastOpenedConversation } from '../data/storage';
import { scheduleConversationReminder, setActiveConversation } from '../notifications';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme';
import { usePreferences } from '../preferences/PreferencesContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Conversation'>;
let messageSequence = 0;

function createMessageId() {
  messageSequence += 1;
  return `${Date.now().toString(36)}-${messageSequence.toString(36)}`;
}

export function ConversationScreen({ route }: Props) {
  const { name, email, company, avatarIndex } = route.params;
  const { preferences } = usePreferences();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>(starterMessages);
  const [draft, setDraft] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isPickingMedia, setIsPickingMedia] = useState(false);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const list = useRef<FlatList<Message>>(null);
  const lastBackgroundedAt = useRef<number | null>(null);
  const sendAttempts = useRef(new Map<string, number>());
  const messagesRef = useRef(messages);
  const lastSubmission = useRef<{ fingerprint: string; at: number } | null>(null);
  messagesRef.current = messages;

  useFocusEffect(useCallback(() => { setActiveConversation(route.params.conversationId); return () => setActiveConversation(null); }, [route.params.conversationId]));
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
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') { lastBackgroundedAt.current = Date.now(); return; }
      if (lastBackgroundedAt.current && Date.now() - lastBackgroundedAt.current > 15_000) {
        messagesRef.current.filter((message) => message.status === 'sending').forEach((message) => sendAttempts.current.set(message.id, (sendAttempts.current.get(message.id) ?? 0) + 1));
        setMessages((current) => current.map((message) => message.status === 'sending' ? { ...message, status: 'failed' } : message));
      }
      lastBackgroundedAt.current = null;
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => { if (messages.length > starterMessages.length) list.current?.scrollToEnd({ animated: true }); }, [messages.length]);

  const deliver = async (message: Message) => {
    const attempt = (sendAttempts.current.get(message.id) ?? 0) + 1;
    sendAttempts.current.set(message.id, attempt);
    setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'sending' } : item));
    try {
      await messageRepository.send(message.body, route.params.conversationId, message.id);
      if (sendAttempts.current.get(message.id) === attempt) setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'sent', time: clockTime() } : item));
    } catch {
      if (sendAttempts.current.get(message.id) === attempt) setMessages((current) => current.map((item) => item.id === message.id ? { ...item, status: 'failed' } : item));
    }
  };

  const submit = () => {
    const body = draft.trim();
    if (!body && !pendingImage) return;
    const fingerprint = `${route.params.conversationId}:${body}:${pendingImage ?? ''}`;
    const previous = lastSubmission.current;
    if (previous?.fingerprint === fingerprint && Date.now() - previous.at < 900) return;
    lastSubmission.current = { fingerprint, at: Date.now() };
    const image = pendingImage;
    const message: Message = { id: createMessageId(), body, attachmentUri: image ?? undefined, outgoing: true, time: clockTime(), status: body ? 'sending' : 'local' };
    setMessages((current) => [...current, message]); setDraft(''); setPendingImage(null);
    if (body) void deliver(message);
  };

  const requestMedia = async (source: 'library' | 'camera') => {
    setShowMediaOptions(false);
    setIsPickingMedia(true);
    try {
      const permission = source === 'library' ? await ImagePicker.requestMediaLibraryPermissionsAsync() : await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', source === 'library' ? 'Ping needs photo access so you can choose an image to preview.' : 'Ping needs camera access so you can take an image to preview.', [
          { text: 'Not now', style: 'cancel' },
          ...(!permission.canAskAgain ? [{ text: 'Open settings', onPress: () => { void Linking.openSettings(); } }] : []),
        ]);
        return;
      }
      const result = source === 'library'
        ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 })
        : await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 });
      if (!result.canceled && result.assets[0]?.uri) setPendingImage(result.assets[0].uri);
    } catch {
      Alert.alert('Unable to open photos', 'Please check your device permissions and try again.');
    } finally {
      setIsPickingMedia(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.outgoing ? styles.outgoingRow : styles.incomingRow]}>
      <View style={[styles.bubble, item.outgoing ? styles.outgoingBubble : styles.incomingBubble]}>
        <Text style={[styles.messageText, item.outgoing && styles.outgoingText]}>{item.body}</Text>
        <View style={styles.messageMeta}><Text style={[styles.messageTime, item.outgoing && styles.outgoingMeta]}>{item.time}</Text>{item.outgoing && <Text accessibilityLabel={`Message ${item.status}`} style={[styles.status, item.status === 'failed' && styles.failed]}>{item.status === 'sending' ? 'Sending…' : item.status === 'sent' ? 'Sent' : item.status === 'local' ? 'Saved locally' : 'Failed'}</Text>}</View>
        {item.attachmentUri && <><Image source={{ uri: item.attachmentUri }} accessibilityLabel="Locally attached photo preview" onError={() => setMessages((current) => current.map((message) => message.id === item.id ? { ...message, attachmentUri: undefined, attachmentExpired: true } : message))} style={styles.messageImage} /><Text style={[styles.attachmentNote, item.outgoing && styles.attachmentNoteOutgoing]}>Local preview · the photo was not uploaded</Text></>}
        {item.attachmentExpired && <Text style={styles.expiredImage}>Image preview expired · never uploaded</Text>}
        {item.status === 'failed' && <Pressable accessibilityRole="button" accessibilityLabel="Retry sending this message" onPress={() => void deliver(item)} style={styles.retryMessage}><Text style={styles.retryText}>Tap to retry</Text></Pressable>}
      </View>
    </View>
  );

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}>
    <View style={styles.contactStrip}><Avatar name={name} size={40} index={avatarIndex} /><View style={styles.contactCopy}><Text style={styles.contactName}>{name}</Text><Text style={styles.contactStatus}>A little while ago</Text></View>{preferences.notificationsEnabled && <Pressable accessibilityRole="button" accessibilityLabel={`Set a notification for ${name}`} accessibilityHint="Sends a local reminder in five seconds" onPress={() => void scheduleConversationReminder({ conversationId: route.params.conversationId, name, avatarIndex, email, company })} style={styles.remind}><Text style={styles.remindText}>♧</Text></Pressable>}</View>
    <FlatList ref={list} data={messages} keyExtractor={(item) => item.id} renderItem={renderMessage} contentContainerStyle={styles.thread} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })} />
    <View style={styles.composerWrap}>
      {pendingImage && <View style={styles.previewStrip}><Image source={{ uri: pendingImage }} accessibilityLabel="Selected photo preview" onError={() => { setPendingImage(null); Alert.alert('Photo preview expired', 'Please choose the photo again.'); }} style={styles.previewImage} /><View style={styles.previewCopy}><Text style={styles.previewTitle}>Ready to attach</Text><Text style={styles.previewNote}>Temporary preview only · not uploaded</Text><Pressable accessibilityRole="button" accessibilityLabel="Choose a different photo" onPress={() => setShowMediaOptions(true)} style={styles.changePhoto}><Text style={styles.changePhotoText}>Choose another</Text></Pressable></View><Pressable accessibilityRole="button" accessibilityLabel="Remove selected image" onPress={() => setPendingImage(null)} style={styles.removeImageButton}><Text style={styles.removeImage}>×</Text></Pressable></View>}
      {showMediaOptions && <View style={styles.mediaMenu}><Pressable accessibilityRole="button" onPress={() => void requestMedia('library')} style={styles.mediaOption}><Text style={styles.mediaIcon}>▧</Text><Text style={styles.mediaLabel}>Choose a photo</Text></Pressable><Pressable accessibilityRole="button" onPress={() => void requestMedia('camera')} style={styles.mediaOption}><Text style={styles.mediaIcon}>◉</Text><Text style={styles.mediaLabel}>Take a photo</Text></Pressable></View>}
      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 10) }]}><Pressable accessibilityRole="button" accessibilityLabel={isPickingMedia ? 'Opening photo picker' : 'Attach photo'} accessibilityHint="Choose a photo or take a new one" onPress={() => setShowMediaOptions((open) => !open)} disabled={isPickingMedia} style={styles.attach}>{isPickingMedia ? <ActivityIndicator size="small" color={colors.greenDark} /> : <Text style={styles.attachText}>＋</Text>}</Pressable><TextInput value={draft} onChangeText={setDraft} placeholder="Write a message…" placeholderTextColor={colors.muted} style={styles.input} multiline maxLength={1000} accessibilityLabel="Write a message" /><Pressable accessibilityRole="button" accessibilityLabel="Send message" accessibilityState={{ disabled: !draft.trim() && !pendingImage }} onPress={submit} disabled={!draft.trim() && !pendingImage} style={[styles.send, !draft.trim() && !pendingImage && styles.sendDisabled]}><Text style={styles.sendLabel}>↑</Text></Pressable></View>
    </View>
  </KeyboardAvoidingView>;
}

function clockTime() { return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  contactStrip: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#fff', borderBottomColor: colors.line, borderBottomWidth: StyleSheet.hairlineWidth },
  contactCopy: { flex: 1 }, contactName: { color: colors.ink, fontSize: 14, fontWeight: '700' }, contactStatus: { color: colors.greenDark, fontSize: 11, marginTop: 2 }, company: { color: colors.muted, fontSize: 10, maxWidth: 100 },
  remind: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' }, remindText: { color: colors.greenDark, fontSize: 21 },
  thread: { padding: 16, paddingBottom: 22, gap: 12 }, messageRow: { width: '100%', flexDirection: 'row' }, outgoingRow: { justifyContent: 'flex-end' }, incomingRow: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: 19, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7 }, incomingBubble: { backgroundColor: '#fff', borderBottomLeftRadius: 6 }, outgoingBubble: { backgroundColor: colors.greenDark, borderBottomRightRadius: 6 },
  messageText: { color: colors.ink, fontSize: 15, lineHeight: 21 }, outgoingText: { color: '#fff' }, messageMeta: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 5 }, messageTime: { color: colors.muted, fontSize: 10 }, outgoingMeta: { color: '#F0FBF5' }, status: { color: '#F0FBF5', fontSize: 10 }, failed: { color: '#FFEAE6', fontWeight: '700' }, retryMessage: { minHeight: 44, paddingTop: 5, paddingHorizontal: 8, justifyContent: 'center', alignSelf: 'flex-end' }, retryText: { color: colors.coral, fontSize: 11, fontWeight: '700' },
  composerWrap: { backgroundColor: '#fff', borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth }, composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 9, paddingHorizontal: 12, paddingTop: 9 }, input: { flex: 1, maxHeight: 110, minHeight: 44, borderRadius: 20, backgroundColor: colors.paper, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 10, color: colors.ink, fontSize: 15 }, send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.greenDark, alignItems: 'center', justifyContent: 'center' }, sendDisabled: { opacity: 0.42 }, sendLabel: { color: '#fff', fontSize: 24, lineHeight: 28, fontWeight: '700' }, attach: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, attachText: { color: colors.greenDark, fontSize: 26, fontWeight: '400' },
  mediaMenu: { flexDirection: 'row', paddingHorizontal: 14, paddingTop: 9, gap: 12 }, mediaOption: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.paper, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 99 }, mediaIcon: { color: colors.greenDark, fontSize: 16 }, mediaLabel: { color: colors.ink, fontSize: 12, fontWeight: '600' },
  previewStrip: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 10 }, previewImage: { width: 46, height: 46, borderRadius: 10 }, previewCopy: { flex: 1 }, previewTitle: { color: colors.ink, fontSize: 12, fontWeight: '700' }, previewNote: { color: colors.muted, fontSize: 10, marginTop: 3 }, removeImageButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, removeImage: { fontSize: 25, color: colors.muted }, messageImage: { width: 180, height: 150, borderRadius: 12, marginTop: 8 }, expiredImage: { color: colors.muted, fontSize: 10, marginTop: 5 },
  changePhoto: { alignSelf: 'flex-start', paddingVertical: 4 }, changePhotoText: { color: colors.greenDark, fontSize: 11, fontWeight: '700' }, attachmentNote: { color: colors.muted, fontSize: 10, marginTop: 4 }, attachmentNoteOutgoing: { color: '#F0FBF5' },
});
