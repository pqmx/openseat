import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AvatarCircle from '../../components/AvatarCircle';
import SessionCard from '../../components/SessionCard';
import PulsingDot from '../../components/PulsingDot';
import { useSessionContext } from '../../hooks/use-session-context';

const FILTERS = ['all', 'study', 'new friends', 'same major', 'just eating'];
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export default function Discover() {
  const { sessions, joinedSessionIds, currentUser, isLoading, refreshSessions, leaveSession } = useSessionContext();
  const [segment, setSegment] = useState<'discover' | 'joined'>('discover');
  const [activeFilter, setActiveFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const today = useMemo(() => DAYS[new Date().getDay()], []);

  const filteredSessions = useMemo(() => sessions.filter((s) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'study') return s.tag.startsWith('study');
    if (activeFilter === 'new friends') return s.tag.startsWith('community');
    if (activeFilter === 'same major') return s.tag.startsWith('same major');
    if (activeFilter === 'just eating') return s.tag === 'just eating';
    return true;
  }), [sessions, activeFilter]);

  const joinedSessions = useMemo(() => sessions.filter((s) => joinedSessionIds.includes(s.id)), [sessions, joinedSessionIds]);
  const startingSoon = joinedSessions[0];
  const later = joinedSessions[1];

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refreshSessions();
    setIsRefreshing(false);
  }, [refreshSessions]);

  const handleLeave = useCallback(async (sessionId: string) => {
    try { await leaveSession(sessionId); } catch {}
  }, [leaveSession]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>table · {today}</Text>
          <Text style={styles.title}>
            {segment === 'discover' ? (
              <>{'who to '}<Text style={styles.titleItalic}>meet today</Text></>
            ) : (
              <Text style={styles.titleItalic}>your tables</Text>
            )}
          </Text>
        </View>
        {currentUser && (
          <TouchableOpacity onPress={() => router.push('/profile')} activeOpacity={0.8}>
            <AvatarCircle initials={currentUser.initials} color={currentUser.color} size="md" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.seg}>
        <TouchableOpacity style={[styles.segBtn, segment === 'discover' && styles.segBtnOn]} onPress={() => setSegment('discover')} activeOpacity={0.8}>
          <Text style={[styles.segBtnText, segment === 'discover' && styles.segBtnTextOn]}>discover</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.segBtn, segment === 'joined' && styles.segBtnOn]} onPress={() => setSegment('joined')} activeOpacity={0.8}>
          <Text style={[styles.segBtnText, segment === 'joined' && styles.segBtnTextOn]}>joined</Text>
          {joinedSessionIds.length > 0 && (
            <View style={styles.badge}><Text style={styles.badgeText}>{joinedSessionIds.length}</Text></View>
          )}
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingCenter}><ActivityIndicator size="large" color="#c0502b" /></View>
      ) : segment === 'discover' ? (
        <FlatList
          style={styles.feed}
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
          data={filteredSessions}
          keyExtractor={(s) => s.id}
          renderItem={({ item }) => <SessionCard session={item} />}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#c0502b" />}
          ListHeaderComponent={
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContent} style={styles.filterBar}>
              {FILTERS.map((f) => (
                <TouchableOpacity key={f} style={[styles.filterChip, activeFilter === f && styles.filterChipOn]} onPress={() => setActiveFilter(f)} activeOpacity={0.8}>
                  <Text style={[styles.filterText, activeFilter === f && styles.filterTextOn]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          }
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>no sessions right now — be the first to start one.</Text></View>}
        />
      ) : (
        <ScrollView style={styles.feed} contentContainerStyle={styles.feedContentJoined} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#c0502b" />}>
          {joinedSessions.length === 0 ? (
            <View style={styles.empty}><Text style={styles.emptyText}>you haven't joined any sessions yet.</Text></View>
          ) : (
            <>
              <View style={styles.groupRow}>
                <Text style={styles.groupLabel}>starting soon</Text>
                <Text style={styles.groupDate}>today</Text>
              </View>
              {startingSoon && (
                <TouchableOpacity style={styles.soonCard} onPress={() => router.push(`/session/${startingSoon.id}`)} activeOpacity={0.88}>
                  <View style={styles.countdown}><PulsingDot /><Text style={styles.countdownText}>{startingSoon.time}</Text></View>
                  <View style={styles.cardTop}><Text style={styles.tag}>{startingSoon.tag}</Text></View>
                  <Text style={styles.joinedIntent}>{startingSoon.intent}</Text>
                  <View style={styles.joinedFoot}>
                    <View style={styles.meta}>
                      <Text style={styles.metaB}>{startingSoon.location}</Text>
                      <View style={styles.dot} />
                      <Text style={styles.metaT}>{startingSoon.time}</Text>
                    </View>
                    <TouchableOpacity style={styles.leaveBtn} onPress={() => handleLeave(startingSoon.id)} activeOpacity={0.8}>
                      <Text style={styles.leaveBtnText}>leave</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              )}
              {later && (
                <>
                  <View style={[styles.groupRow, styles.groupRowLater]}>
                    <Text style={styles.groupLabel}>later</Text>
                    <Text style={styles.groupDate}>today</Text>
                  </View>
                  <View style={styles.card}>
                    <View style={styles.cardTop}><Text style={styles.tag}>{later.tag}</Text></View>
                    <Text style={styles.joinedIntent}>{later.intent}</Text>
                    <View style={styles.joinedFoot}>
                      <View style={styles.meta}>
                        <Text style={styles.metaB}>{later.location}</Text>
                        <View style={styles.dot} />
                        <Text style={styles.metaT}>{later.time}</Text>
                      </View>
                      <TouchableOpacity style={styles.leaveBtn} onPress={() => handleLeave(later.id)} activeOpacity={0.8}>
                        <Text style={styles.leaveBtnText}>leave</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 18, paddingTop: 8, paddingBottom: 4 },
  eyebrow: { fontSize: 11, color: '#c0502b', letterSpacing: 1.4, fontWeight: '500', textTransform: 'uppercase', marginBottom: 3 },
  title: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 24, color: '#1A1916', letterSpacing: -0.4, lineHeight: 29 },
  titleItalic: { fontFamily: 'PlayfairDisplay_400Regular_Italic', color: '#c0502b' },
  seg: { flexDirection: 'row', backgroundColor: '#EFEDE5', marginHorizontal: 16, marginTop: 8, marginBottom: 6, padding: 3, borderRadius: 10, gap: 2 },
  segBtn: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  segBtnOn: { backgroundColor: '#FFFFFF' },
  segBtnText: { fontSize: 14, color: '#5F5E5A', fontWeight: '500' },
  segBtnTextOn: { color: '#1A1916' },
  badge: { backgroundColor: '#c0502b', borderRadius: 20, paddingHorizontal: 5, paddingVertical: 1, minWidth: 16, alignItems: 'center' },
  badgeText: { fontSize: 11, color: '#FBFAF5', fontWeight: '500' },
  filterBar: { marginBottom: 8 },
  filterContent: { paddingHorizontal: 16, gap: 6, flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.18)', backgroundColor: '#FFFFFF', flexShrink: 0 },
  filterChipOn: { backgroundColor: '#2C2C2A', borderColor: '#2C2C2A' },
  filterText: { fontSize: 13, color: '#5F5E5A' },
  filterTextOn: { color: '#FBFAF5' },
  feed: { flex: 1 },
  feedContent: { paddingHorizontal: 14, paddingTop: 4, paddingBottom: 14, gap: 7 },
  feedContentJoined: { paddingHorizontal: 14, paddingBottom: 14 },
  loadingCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingTop: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: '#888780', textAlign: 'center', lineHeight: 20 },
  groupRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 8, paddingBottom: 6 },
  groupRowLater: { paddingTop: 14 },
  groupLabel: { fontSize: 12, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '500' },
  groupDate: { fontSize: 12, color: '#1A1916', fontWeight: '500' },
  card: { backgroundColor: '#FFFFFF', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)', borderRadius: 12, padding: 13, paddingHorizontal: 14, marginBottom: 7 },
  soonCard: { backgroundColor: '#FFFCF5', borderWidth: 0.5, borderColor: '#c0502b', borderRadius: 12, padding: 13, paddingHorizontal: 14, marginBottom: 7 },
  countdown: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  countdownText: { fontSize: 11, color: '#c0502b', letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '500' },
  cardTop: { marginBottom: 5 },
  tag: { fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: '#c0502b', fontWeight: '500' },
  joinedIntent: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 15, lineHeight: 20, color: '#2C2C2A', letterSpacing: -0.1, marginBottom: 9 },
  joinedFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  metaB: { fontSize: 12, color: '#2C2C2A', fontWeight: '500' },
  metaT: { fontSize: 12, color: '#5F5E5A' },
  dot: { width: 2, height: 2, backgroundColor: '#B4B2A9', borderRadius: 1 },
  leaveBtn: { borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.15)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  leaveBtnText: { fontSize: 12, color: '#5F5E5A' },
});
