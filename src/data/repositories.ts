import { Contact } from './contacts';
import { getRemoteContacts, postDemoMessage } from './httpApi';

export interface ContactRepository {
  list(): Promise<Contact[]>;
}

export interface MessageRepository {
  send(body: string, contactId: string, requestId: string): Promise<void>;
}

export const contactRepository: ContactRepository = { list: getRemoteContacts };
export const messageRepository: MessageRepository = { send: postDemoMessage };
