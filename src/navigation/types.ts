export type RootStackParamList = {
  MainTabs: undefined;
  Conversation: { conversationId: string; name: string; avatarIndex: number; email?: string; company?: string };
};

export type TabParamList = { Chats: undefined; Profile: undefined };
