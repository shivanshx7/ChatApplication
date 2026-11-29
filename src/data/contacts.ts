export type Contact = { id: string; name: string; email: string; company: string; preview: string; time: string; unread: number };
export type ContactSnapshot = { contacts: Contact[]; stale: boolean; updatedAt: string };
