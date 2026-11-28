export type MessageStatus = 'sending' | 'sent' | 'failed';
export type Message = { id: string; body: string; outgoing: boolean; time: string; status: MessageStatus; attachmentUri?: string; attachmentExpired?: boolean };

export const starterMessages: Message[] = [
  { id: 'hello', body: 'Hey! How have you been?', outgoing: false, time: '10:18 AM', status: 'sent' },
  { id: 'reply', body: 'Really good, thanks for asking 🌿', outgoing: true, time: '10:20 AM', status: 'sent' },
  { id: 'question', body: 'Want to grab a coffee sometime this week?', outgoing: false, time: '10:21 AM', status: 'sent' },
];

export async function sendDemoMessage(body: string, contactId: string) {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Ping message', body, userId: Number(contactId) || 1 }),
  });
  if (!response.ok) throw new Error('Message could not be sent. Check your connection and retry.');
}
