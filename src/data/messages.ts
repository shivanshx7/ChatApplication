export type MessageStatus = 'sending' | 'sent' | 'failed' | 'local';
export type Message = { id: string; body: string; outgoing: boolean; time: string; status: MessageStatus; attachmentUri?: string; attachmentExpired?: boolean };

export const starterMessages: Message[] = [
  { id: 'hello', body: 'Hey! How have you been?', outgoing: false, time: '10:18 AM', status: 'sent' },
  { id: 'reply', body: 'Really good, thanks for asking 🌿', outgoing: true, time: '10:20 AM', status: 'sent' },
  { id: 'question', body: 'Want to grab a coffee sometime this week?', outgoing: false, time: '10:21 AM', status: 'sent' },
];

