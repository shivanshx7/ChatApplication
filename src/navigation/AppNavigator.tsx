import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { InboxScreen } from '../screens/InboxScreen';
import { ConversationScreen } from '../screens/ConversationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors } from '../theme';
import { RootStackParamList, TabParamList } from './types';
import { navigationRef } from './navigationRef';
import { consumeNotificationTarget, openNotificationTarget } from '../notifications';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.greenDark, tabBarInactiveTintColor: colors.muted, tabBarStyle: { backgroundColor: '#FFFFFF', borderTopColor: colors.line, height: 62, paddingTop: 7, paddingBottom: 7 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' } }}>
    <Tabs.Screen name="Chats" component={InboxScreen} options={{ tabBarLabel: 'Chats' }} />
    <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'You' }} />
  </Tabs.Navigator>;
}

export function AppNavigator() {
  useEffect(() => {
    const last = Notifications.getLastNotificationResponse();
    if (last) openNotificationTarget(last.notification.request.content.data);
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => openNotificationTarget(response.notification.request.content.data));
    return () => subscription.remove();
  }, []);
  return <NavigationContainer ref={navigationRef} onReady={consumeNotificationTarget}><Stack.Navigator screenOptions={{ animation: 'slide_from_right' }}><Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} /><Stack.Screen name="Conversation" component={ConversationScreen} options={({ route }) => ({ title: route.params.name, headerTintColor: colors.greenDark, headerShadowVisible: false, headerStyle: { backgroundColor: colors.paper }, gestureEnabled: Platform.OS === 'ios' })} /></Stack.Navigator></NavigationContainer>;
}
