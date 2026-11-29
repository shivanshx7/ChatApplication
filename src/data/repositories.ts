import AsyncStorage from '@react-native-async-storage/async-storage';
import { Contact, ContactSnapshot } from './contacts';
import { getRemoteContacts, postDemoMessage } from './httpApi';

export interface ContactRepository {
  list(): Promise<ContactSnapshot>;
}

export interface MessageRepository {
  send(body: string, contactId: string, requestId: string): Promise<void>;
}

const CONTACT_CACHE_KEY = 'ping:contacts:v1';
type CachedContacts = { contacts: Contact[]; updatedAt: string };

export const contactRepository: ContactRepository = {
  async list() {
    try {
      const contacts = await getRemoteContacts();
      const updatedAt = new Date().toISOString();
      await AsyncStorage.setItem(CONTACT_CACHE_KEY, JSON.stringify({ contacts, updatedAt } satisfies CachedContacts)).catch(() => undefined);
      return { contacts, stale: false, updatedAt };
    } catch (networkError) {
      try {
        const raw = await AsyncStorage.getItem(CONTACT_CACHE_KEY);
        if (raw) {
          const cached = JSON.parse(raw) as CachedContacts;
          if (Array.isArray(cached.contacts) && cached.contacts.length && typeof cached.updatedAt === 'string') return { ...cached, stale: true };
        }
      } catch { /* A corrupt or unavailable cache falls through to the network error. */ }
      throw networkError;
    }
  },
};
export const messageRepository: MessageRepository = { send: postDemoMessage };
