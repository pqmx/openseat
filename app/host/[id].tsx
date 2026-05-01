import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { router, useLocalSearchParams } from 'expo-router';
import AvatarCircle from '../../components/AvatarCircle';
import PulsingDot from '../../components/PulsingDot';
import DirectionsButton from '../../components/DirectionsButton';
import { useSessionContext } from '../../hooks/use-session-context';

export default function HostView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sessions, deleteSession } = useSessionContext();
  const session = sessions.find((s) => s.id === id) ?? sessions[0];

  if (!session) return null;

  const spotsLeft = session.spotsTotal - session.spotsTaken;
  const fillPct = (session.spotsTaken / session.spotsTotal) * 100;

  async function handleCancel() {
    try { await deleteSession(session.id); } catch {}
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topLabel}>your session</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        <View style={styles.liveBadge}>
          <PulsingDot />
          <Text style={styles.liveText}>session is live</Text>
        </View>

        <Text style={styles.tag}>{session.tag}</Text>
        <Text style={styles.intent}>{session.intent}</Text>

        {session.latitude !== 0 && session.longitude !== 0 && (
          <View style={styles.mapCard}>
            <MapView
              style={styles.map}
              region={{
                latitude: session.latitude,
                longitude: session.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
              }}
              scrollEnabled={false}
              zoomEnabled={false}
              rotateEnabled={false}
              pitchEnabled={false}
              pointerEvents="none"
            >
              <Marker
                coordinate={{ latitude: session.latitude, longitude: session.longitude }}
                title={session.location}
              />
            </MapView>
            <View style={styles.mapInfo}>
              <View style={styles.mapTextCol}>
                <Text style={styles.mapName} numberOfLines={1}>{session.location}</Text>
                {session.locationAddress ? (
                  <Text style={styles.mapAddress} numberOfLines={2}>{session.locationAddress}</Text>
                ) : null}
              </View>
            </View>
            <View style={styles.mapActions}>
              <DirectionsButton
                latitude={session.latitude}
                longitude={session.longitude}
                title={session.location}
              />
            </View>
          </View>
        )}

        <View style={styles.grid}>
          <View style={styles.gridCell}>
            <Text style={styles.gridKey}>where</Text>
            <Text style={styles.gridVal}>{session.location}</Text>
          </View>
          <View style={[styles.gridCell, styles.gridCellMid]}>
            <Text style={styles.gridKey}>when</Text>
            <Text style={styles.gridVal}>{session.time}</Text>
          </View>
        </View>

        <View style={styles.spotsRow}>
          <Text style={styles.spotsLabel}>spots filled</Text>
          <Text style={styles.spotsCount}><Text style={styles.spotsNum}>{session.spotsTaken}</Text>{` of ${session.spotsTotal}`}</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${fillPct}%` as any }]} />
        </View>
        <Text style={styles.spotsHint}>
          {spotsLeft === 0 ? 'full — no more spots available' : `${spotsLeft} spot${spotsLeft > 1 ? 's' : ''} still open`}
        </Text>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionLabel}>at the table</Text>
          <Text style={styles.sectionCount}>{session.spotsTaken} joined</Text>
        </View>

        {session.attendees.map((person, i) => (
          <View key={i} style={styles.personRow}>
            <AvatarCircle initials={person.initials} color={person.color} size="md" />
            <View style={styles.personInfo}>
              <Text style={styles.personName}>{person.name}</Text>
              <Text style={styles.personMeta}>{person.year}{person.year && person.major ? ' · ' : ''}{person.major}</Text>
              <View style={styles.personTags}>
                {person.interests.map((tag) => <Text key={tag} style={styles.personTag}>{tag}</Text>)}
              </View>
            </View>
          </View>
        ))}

        {spotsLeft > 0 && (
          <View style={styles.emptySlots}>
            {Array.from({ length: spotsLeft }).map((_, i) => (
              <View key={i} style={styles.emptySlot}>
                <View style={styles.emptyAvatar} />
                <Text style={styles.emptyLabel}>open spot</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.cta}>
        <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.8}>
          <Text style={styles.cancelText}>cancel session</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  back: { fontSize: 22, color: '#1A1916', width: 24 },
  topLabel: { fontSize: 13, color: '#5F5E5A', fontWeight: '500' },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingBottom: 24 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFFCF5', borderWidth: 0.5, borderColor: '#c0502b', borderRadius: 20, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, marginBottom: 16 },
  liveText: { fontSize: 12, color: '#c0502b', fontWeight: '500', letterSpacing: 0.4 },
  tag: { fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: '#c0502b', fontWeight: '500', marginBottom: 6 },
  intent: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 22, lineHeight: 27, color: '#1A1916', letterSpacing: -0.4, marginBottom: 16 },
  mapCard: { borderRadius: 12, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.1)', backgroundColor: '#FFFFFF', marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  map: { width: '100%', height: 150 },
  mapInfo: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 4 },
  mapTextCol: { flex: 1 },
  mapName: { fontSize: 14, fontWeight: '600', color: '#1A1916' },
  mapAddress: { fontSize: 12, color: '#888780', marginTop: 2, lineHeight: 16 },
  mapActions: { paddingHorizontal: 12, paddingBottom: 12 },
  grid: { flexDirection: 'row', backgroundColor: '#F1EFE8', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 4, marginBottom: 20 },
  gridCell: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  gridCellMid: { borderLeftWidth: 0.5, borderRightWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)' },
  gridKey: { fontSize: 11, color: '#888780', letterSpacing: 1, textTransform: 'uppercase', fontWeight: '500' },
  gridVal: { fontSize: 13, color: '#1A1916', fontWeight: '500', marginTop: 3 },
  spotsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  spotsLabel: { fontSize: 12, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '500' },
  spotsCount: { fontSize: 13, color: '#5F5E5A' },
  spotsNum: { color: '#c0502b', fontWeight: '600' },
  track: { height: 5, backgroundColor: '#F1EFE8', borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  trackFill: { height: '100%', backgroundColor: '#c0502b', borderRadius: 3 },
  spotsHint: { fontSize: 12, color: '#888780', marginBottom: 20 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionLabel: { fontSize: 12, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '500' },
  sectionCount: { fontSize: 12, color: '#1A1916', fontWeight: '500' },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)', backgroundColor: '#FFFFFF', marginBottom: 6 },
  personInfo: { flex: 1, minWidth: 0 },
  personName: { fontSize: 15, fontWeight: '500', color: '#1A1916' },
  personMeta: { fontSize: 12, color: '#5F5E5A', marginTop: 2 },
  personTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 5 },
  personTag: { fontSize: 11, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 20, backgroundColor: '#F1EFE8', color: '#5F5E5A', overflow: 'hidden' },
  emptySlots: { gap: 6, marginTop: 4 },
  emptySlot: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.06)', borderStyle: 'dashed' },
  emptyAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.04)', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)', borderStyle: 'dashed' },
  emptyLabel: { fontSize: 13, color: '#B4B2A9' },
  cta: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.06)', backgroundColor: '#FBFAF5' },
  cancelBtn: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.14)', borderRadius: 13, paddingVertical: 13, alignItems: 'center' },
  cancelText: { fontSize: 15, color: '#C0392B', fontWeight: '500' },
});
