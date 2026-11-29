import { Contact } from './contacts';

type RemoteUser = { id: number; name: string; email: string; company?: { name?: string } };

export async function getRemoteContacts(): Promise<Contact[]> {
  const response = await fetch('https://jsonplaceholder.typicode.com/users');
  if (!response.ok) throw new Error(`The contact service returned ${response.status}.`);
  const users = (await response.json()) as RemoteUser[];
  if (!Array.isArray(users) || users.length === 0) throw new Error('No conversations were found.');
  const previews = ['That sounds like a lovely plan ✨', 'Sent you the notes!', 'Coffee this week?', 'Haha, exactly 😄', 'See you soon!'];
  const times = ['now', '8:42 AM', 'Yesterday', 'Yesterday', 'Mon'];
  return users.map((user, index) => ({ id: String(user.id), name: user.name, email: user.email, company: user.company?.name ?? 'A friend', preview: previews[index % previews.length], time: times[index % times.length], unread: index % 4 === 1 ? 2 : 0 }));
}

export async function postDemoMessage(body: string, contactId: string, requestId: string) {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
    body: JSON.stringify({ title: 'Ping message', body, userId: Number(contactId) || 1 }),
  });
  if (!response.ok) throw new Error('Message could not be sent. Check your connection and retry.');
}
