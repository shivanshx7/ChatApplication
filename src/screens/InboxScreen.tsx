import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Avatar } from '../components/Avatar';
import { Contact } from '../data/contacts';
import { contactRepository } from '../data/repositories';
import { loadLastOpenedConversation } from '../data/storage';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme';
import { usePreferences } from '../preferences/PreferencesContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function InboxScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const { preferences } = usePreferences();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastOpenedId, setLastOpenedId] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const snapshot = await contactRepository.list();
      setContacts(snapshot.contacts); setStale(snapshot.stale); setUpdatedAt(snapshot.updatedAt);
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Something went wrong.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { void loadLastOpenedConversation().then(setLastOpenedId).catch(() => undefined); }, []);
  useFocusEffect(useCallback(() => {
    void load();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') void load(true); });
    return () => subscription.remove();
  }, [load]));

  const renderContact = ({ item, index }: { item: Contact; index: number }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open conversation with ${item.name}`} accessibilityHint="Opens the message thread" onPress={() => navigation.navigate('Conversation', { conversationId: item.id, name: item.name, avatarIndex: index, email: item.email, company: item.company })} style={({ pressed }) => [styles.row, { paddingVertical: preferences.compactRows ? 7 : 13 }, pressed && styles.pressed]}>
      <Avatar name={item.name} index={index} size={preferences.compactRows ? 42 : 52} />
      <View style={styles.rowBody}>
        <View style={styles.rowTop}><Text style={styles.name} numberOfLines={1}>{item.name}</Text><Text style={styles.time}>{item.time}</Text></View>
        <View style={styles.rowBottom}><Text style={styles.preview} numberOfLines={1}>{item.preview}</Text>{item.unread > 0 && <View style={styles.unread}><Text style={styles.unreadText}>{item.unread}</Text></View>}</View>
      </View>
    </Pressable>
  );
  const visibleContacts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return contacts;
    return contacts.filter((contact) => `${contact.name} ${contact.email} ${contact.company} ${contact.preview}`.toLocaleLowerCase().includes(query));
  }, [contacts, search]);

  return <View style={[styles.screen, { paddingTop: Math.max(insets.top, spacing.lg) }]}>
    <Text style={styles.kicker}>YOUR LITTLE CORNER OF THE INTERNET</Text><Text style={styles.title}>Messages<Text style={styles.period}>.</Text></Text>
    <Text style={styles.subtitle}>A few good conversations go a long way.</Text>
    <View style={styles.searchBox}><Text accessible={false} style={styles.searchIcon}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Find a conversation" placeholderTextColor={colors.muted} style={styles.searchInput} returnKeyType="search" accessibilityLabel="Search conversations by name or email" /><Pressable accessibilityRole="button" accessibilityLabel="Clear search" accessibilityState={{ disabled: !search }} onPress={() => setSearch('')} hitSlop={8} style={styles.clearSearchButton}><Text style={styles.clearSearch}>{search ? '×' : ''}</Text></Pressable></View>
    {lastOpenedId && !loading && contacts.some((contact) => contact.id === lastOpenedId) && <Pressable accessibilityRole="button" onPress={() => { const contact = contacts.find((item) => item.id === lastOpenedId)!; navigation.navigate('Conversation', { conversationId: contact.id, name: contact.name, avatarIndex: contacts.indexOf(contact), email: contact.email, company: contact.company }); }} style={styles.resume}><Text style={styles.resumeText}>↗  Pick up your last conversation</Text></Pressable>}
    {stale && <View style={styles.staleBanner}><Text style={styles.staleTitle}>Showing saved conversations</Text><Text style={styles.staleNote}>Last updated {updatedAt ? new Date(updatedAt).toLocaleString() : 'earlier'} · pull down to try again</Text></View>}
    {loading ? <View style={styles.center}><ActivityIndicator color={colors.green} /><Text style={styles.stateText}>Finding your people…</Text></View>
      : error ? <View style={styles.center}><Text style={styles.errorTitle}>Couldn’t refresh your chats</Text><Text style={styles.stateText}>{error}</Text><Pressable accessibilityRole="button" onPress={() => void load()} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View>
        : visibleContacts.length === 0 ? <View style={styles.empty}><Text style={styles.emptyIcon}>⌕</Text><Text style={styles.emptyTitle}>{search ? 'No matches yet' : 'No conversations yet'}</Text><Text style={styles.emptyText}>{search ? 'Try a different name, email, or company.' : 'When you start a chat, it will show up here.'}</Text>{search.length > 0 && <Pressable accessibilityRole="button" onPress={() => setSearch('')} style={styles.clearButton}><Text style={styles.clearButtonText}>Clear search</Text></Pressable>}</View>
          : <FlatList data={visibleContacts} keyExtractor={(item) => item.id} renderItem={({ item }) => renderContact({ item, index: contacts.indexOf(item) })} contentContainerStyle={styles.list} ItemSeparatorComponent={() => <View style={styles.separator} />} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={colors.green} />} showsVerticalScrollIndicator={false} />}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: spacing.md },
  kicker: { color: colors.greenDark, fontSize: 10, fontWeight: '700', letterSpacing: 1.2, marginHorizontal: spacing.sm },
  title: { color: colors.ink, fontSize: 34, fontWeight: '800', marginTop: 8, marginHorizontal: spacing.sm, letterSpacing: -1 },
  period: { color: colors.green }, subtitle: { color: colors.muted, marginTop: 4, fontSize: 14, marginHorizontal: spacing.sm, marginBottom: spacing.lg },
  list: { backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md }, pressed: { opacity: 0.68 }, rowBody: { flex: 1, borderBottomWidth: 0, minWidth: 0 },
  resume: { alignSelf: 'flex-start', backgroundColor: colors.mint, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 9, marginHorizontal: spacing.sm, marginBottom: 12 }, resumeText: { color: colors.greenDark, fontSize: 12, fontWeight: '700' },
  staleBanner: { backgroundColor: '#FFF1D8', borderRadius: radius.sm, paddingHorizontal: 13, paddingVertical: 10, marginHorizontal: spacing.sm, marginBottom: 12 }, staleTitle: { color: colors.warning, fontWeight: '700', fontSize: 12 }, staleNote: { color: colors.muted, fontSize: 10, marginTop: 3 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, paddingHorizontal: 14, minHeight: 48, marginHorizontal: spacing.sm, marginBottom: 14 }, searchIcon: { fontSize: 22, color: colors.muted, marginRight: 8 }, searchInput: { flex: 1, color: colors.ink, fontSize: 14, paddingVertical: 8 }, clearSearchButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }, clearSearch: { color: colors.muted, fontSize: 22, width: 24, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl }, emptyIcon: { color: colors.green, fontSize: 38 }, emptyTitle: { color: colors.ink, fontSize: 18, fontWeight: '700', marginTop: 10 }, emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6 }, clearButton: { marginTop: 16, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: colors.mint, borderRadius: radius.pill }, clearButtonText: { color: colors.greenDark, fontSize: 12, fontWeight: '700' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }, name: { color: colors.ink, fontSize: 15, fontWeight: '700', flex: 1 }, time: { color: colors.muted, fontSize: 11 },
  rowBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 4 }, preview: { color: colors.muted, fontSize: 13, flex: 1 }, unread: { backgroundColor: colors.green, minWidth: 21, height: 21, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: 8 }, unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginLeft: 66 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm }, stateText: { color: colors.muted, textAlign: 'center', fontSize: 14 }, errorTitle: { color: colors.ink, fontWeight: '700', fontSize: 17 }, retry: { backgroundColor: colors.greenDark, borderRadius: radius.pill, paddingVertical: 11, paddingHorizontal: 22, marginTop: 6 }, retryText: { color: '#fff', fontWeight: '700' },
});
