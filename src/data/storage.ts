import AsyncStorage from '@react-native-async-storage/async-storage';
import { Message } from './messages';

const MESSAGES_KEY = 'ping:messages:v1';
const LAST_OPENED_KEY = 'ping:last-opened:v1';
const draftKey = (id: string) => `ping:draft:${id}:v1`;

export async function loadConversationMessages(id: string): Promise<Message[] | null> {
  const raw = await AsyncStorage.getItem(MESSAGES_KEY);
  if (!raw) return null;
  const saved = JSON.parse(raw) as Record<string, Message[]>;
  const list = saved[id];
  if (!Array.isArray(list)) return null;
  return list.map((message) => ({
    ...message,
    status: message.status === 'sending' ? 'failed' : message.status,
    attachmentExpired: Boolean(message.attachmentUri) || message.attachmentExpired,
    attachmentUri: undefined,
  }));
}

export async function saveConversationMessages(id: string, messages: Message[]) {
  const raw = await AsyncStorage.getItem(MESSAGES_KEY);
  const saved = raw ? JSON.parse(raw) as Record<string, Message[]> : {};
  const restorable = messages.map(({ attachmentUri, ...message }) => ({ ...message, attachmentExpired: Boolean(attachmentUri) || message.attachmentExpired }));
  await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify({ ...saved, [id]: restorable }));
}

export async function loadDraft(id: string) { return (await AsyncStorage.getItem(draftKey(id))) ?? ''; }
export async function saveDraft(id: string, draft: string) { await AsyncStorage.setItem(draftKey(id), draft); }
export async function loadLastOpenedConversation() { return AsyncStorage.getItem(LAST_OPENED_KEY); }
export async function saveLastOpenedConversation(id: string) { await AsyncStorage.setItem(LAST_OPENED_KEY, id); }
