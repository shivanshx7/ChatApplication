import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { navigationRef } from './navigation/navigationRef';
import { RootStackParamList } from './navigation/types';

type ConversationTarget = RootStackParamList['Conversation'];
let activeConversationId: string | null = null;
let pendingTarget: ConversationTarget | null = null;

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const conversationId = notification.request.content.data?.conversationId;
    const alreadyReading = typeof conversationId === 'string' && conversationId === activeConversationId;
    return { shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: !alreadyReading, shouldShowList: !alreadyReading };
  },
});

export function setActiveConversation(id: string | null) { activeConversationId = id; }

export async function scheduleConversationReminder(target: ConversationTarget) {
  try {
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('messages', { name: 'Messages', importance: Notifications.AndroidImportance.DEFAULT });
    const current = await Notifications.getPermissionsAsync();
    const result = current.granted ? current : await Notifications.requestPermissionsAsync();
    if (!result.granted) {
      Alert.alert('Notifications are off', 'Allow notifications in your device settings to receive this Ping reminder.');
      return false;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: `A little ping from ${target.name}`, body: 'Tap to open your conversation.', data: { ...target } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: Platform.OS === 'android' ? 'messages' : undefined },
    });
    Alert.alert('Reminder set', 'A local notification will arrive in a few seconds.');
    return true;
  } catch {
    Alert.alert('Could not set a reminder', 'Please try again after checking your notification settings.');
    return false;
  }
}

export function openNotificationTarget(data: Record<string, unknown> | undefined) {
  if (!data || typeof data.conversationId !== 'string' || typeof data.name !== 'string') return;
  const target: ConversationTarget = {
    conversationId: data.conversationId,
    name: data.name,
    avatarIndex: typeof data.avatarIndex === 'number' ? data.avatarIndex : 0,
    email: typeof data.email === 'string' ? data.email : undefined,
    company: typeof data.company === 'string' ? data.company : undefined,
  };
  pendingTarget = target;
  consumeNotificationTarget();
}

export function consumeNotificationTarget() {
  if (!pendingTarget || !navigationRef.isReady()) return;
  const target = pendingTarget;
  pendingTarget = null;
  const current = navigationRef.getCurrentRoute();
  if (current?.name === 'Conversation' && current.params?.conversationId === target.conversationId) return;
  navigationRef.navigate('Conversation', target);
  Notifications.clearLastNotificationResponse();
}
