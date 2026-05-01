import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import PreviewBlock from '../components/PreviewBlock';
import LocationSearchInput, { PlaceDetails } from '../components/LocationSearchInput';
import { useSessionContext } from '../hooks/use-session-context';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildDays(): { key: string; label: string; sub: string; date: Date }[] {
  const now = new Date();
  return [0, 1, 2].map((i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const monthDay = `${d.getMonth() + 1}/${d.getDate()}`;
    let label = d.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
    if (i === 0) label = 'today';
    if (i === 1) label = 'tmrw';
    return { key: d.toISOString().slice(0, 10), label, sub: monthDay, date: d };
  });
}

function formatTime(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const ampm = h < 12 ? 'am' : 'pm';
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const minStr = m === 0 ? ':00' : `:${m.toString().padStart(2, '0')}`;
  return `${display}${minStr} ${ampm}`;
}

function roundToNext15(d: Date): Date {
  const out = new Date(d);
  const m = out.getMinutes();
  out.setMinutes(Math.ceil((m + 1) / 15) * 15, 0, 0);
  return out;
}

const DAYS = buildDays();

// ─── Component ───────────────────────────────────────────────────────────────

export default function CreateDetails() {
  const { intent } = useLocalSearchParams<{ intent: string }>();
  const { createSession } = useSessionContext();
  const [location, setLocation] = useState('');
  const [placeDetails, setPlaceDetails] = useState<PlaceDetails | null>(null);
  const [selectedDay, setSelectedDay] = useState(DAYS[0].key);
  const [time, setTime] = useState(() => roundToNext15(new Date()));
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === 'ios');
  const [spots, setSpots] = useState('4');
  const [isPosting, setIsPosting] = useState(false);

  const handlePlaceSelected = useCallback((place: PlaceDetails) => {
    setPlaceDetails(place);
  }, []);

  const onTimeChange = useCallback((_event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selected) setTime(selected);
  }, []);

  // Build ISO timestamp
  const buildTimestamp = useCallback(() => {
    const day = DAYS.find((d) => d.key === selectedDay);
    if (!day) return new Date().toISOString();
    const dt = new Date(day.date);
    dt.setHours(time.getHours(), time.getMinutes(), 0, 0);
    return dt.toISOString();
  }, [selectedDay, time]);

  // Validate not in past
  const isInPast = useMemo(() => {
    const day = DAYS.find((d) => d.key === selectedDay);
    if (!day) return false;
    const dt = new Date(day.date);
    dt.setHours(time.getHours(), time.getMinutes(), 0, 0);
    return dt.getTime() <= Date.now();
  }, [selectedDay, time]);

  const spotsNum = parseInt(spots, 10);
  const spotsValid = !isNaN(spotsNum) && spotsNum >= 1 && spotsNum <= 20;
  const canPost = !isInPast && spotsValid && !isPosting;

  const selectedDayObj = DAYS.find((d) => d.key === selectedDay);
  const dayLabel = selectedDayObj?.label ?? '';
  const timeLabel = formatTime(time);
  const previewMeta = `${location || 'somewhere cool'} · ${dayLabel} ${timeLabel} · ${spots} spots`;

  function decSpots() { setSpots(String(Math.max(1, (spotsNum || 2) - 1))); }
  function incSpots() { setSpots(String(Math.min(20, (spotsNum || 0) + 1))); }

  async function handlePost() {
    if (!canPost) return;
    if (isInPast) {
      Alert.alert('Invalid time', 'That time has already passed. Pick a future time.');
      return;
    }
    setIsPosting(true);
    try {
      const sessionId = await createSession({
        intent: intent ?? '',
        location: placeDetails?.name || location || 'TBD',
        locationAddress: placeDetails?.address ?? '',
        latitude: placeDetails?.latitude ?? 0,
        longitude: placeDetails?.longitude ?? 0,
        time: buildTimestamp(),
        spotsTotal: spotsNum,
        tag: '',
      });
      router.replace(`/host/${sessionId}`);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not create session. Try again.');
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <SafeAreaView style={st.safe}>
      {/* Top bar */}
      <View style={st.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={st.back}>←</Text>
        </TouchableOpacity>
        <Text style={st.step}>2 of 2</Text>
        <View style={st.spacer} />
      </View>

      <ScrollView
        style={st.scroll}
        contentContainerStyle={st.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <Text style={st.head}>
          {'when & '}
          <Text style={st.headItalic}>where</Text>
        </Text>
        <Text style={st.sub}>pick your spot and time.</Text>

        {/* ── Where ───────────────────────────── */}
        <Text style={st.sectionLabel}>where</Text>
        <LocationSearchInput
          value={location}
          onChangeText={setLocation}
          onPlaceSelected={handlePlaceSelected}
        />

        {/* ── Day ─────────────────────────────── */}
        <Text style={st.sectionLabel}>day</Text>
        <View style={st.dayRow}>
          {DAYS.map((d) => {
            const on = selectedDay === d.key;
            return (
              <TouchableOpacity
                key={d.key}
                style={[st.dayCard, on && st.dayCardOn]}
                onPress={() => setSelectedDay(d.key)}
                activeOpacity={0.8}
              >
                <Text style={[st.dayCardLabel, on && st.dayCardLabelOn]}>{d.label}</Text>
                <Text style={[st.dayCardSub, on && st.dayCardSubOn]}>{d.sub}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Time ────────────────────────────── */}
        <Text style={st.sectionLabel}>time</Text>
        <View style={st.timeCard}>
          {Platform.OS === 'android' ? (
            <TouchableOpacity style={st.timeRow} onPress={() => setShowTimePicker(true)} activeOpacity={0.7}>
              <Text style={st.timeValue}>{timeLabel}</Text>
              <Text style={st.timeHint}>tap to change</Text>
            </TouchableOpacity>
          ) : (
            <View style={st.timePickerIOS}>
              <DateTimePicker
                value={time}
                mode="time"
                display="spinner"
                onChange={onTimeChange}
                minuteInterval={5}
                themeVariant="light"
                style={st.picker}
              />
            </View>
          )}
          {isInPast && (
            <View style={st.warnRow}>
              <View style={st.warnDot} />
              <Text style={st.warnText}>this time has already passed</Text>
            </View>
          )}
        </View>

        {showTimePicker && Platform.OS === 'android' && (
          <DateTimePicker
            value={time}
            mode="time"
            display="spinner"
            onChange={onTimeChange}
            minuteInterval={5}
          />
        )}

        {/* ── Spots ───────────────────────────── */}
        <Text style={st.sectionLabel}>spots open</Text>
        <View style={st.spotsCard}>
          <TouchableOpacity
            style={[st.spotsBtn, spotsNum <= 1 && st.spotsBtnDim]}
            onPress={decSpots}
            activeOpacity={0.7}
            disabled={spotsNum <= 1}
          >
            <Text style={st.spotsBtnText}>−</Text>
          </TouchableOpacity>

          <View style={st.spotsCenter}>
            <TextInput
              style={st.spotsInput}
              value={spots}
              onChangeText={(t) => setSpots(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              maxLength={2}
              selectTextOnFocus
            />
            <Text style={st.spotsSubtext}>
              {spotsValid ? (spotsNum === 1 ? 'person' : 'people') : ''}
            </Text>
          </View>

          <TouchableOpacity
            style={[st.spotsBtn, spotsNum >= 20 && st.spotsBtnDim]}
            onPress={incSpots}
            activeOpacity={0.7}
            disabled={spotsNum >= 20}
          >
            <Text style={st.spotsBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        {!spotsValid && spots.length > 0 && (
          <View style={[st.warnRow, { marginTop: 6 }]}>
            <View style={st.warnDot} />
            <Text style={st.warnText}>enter a number between 1 and 20</Text>
          </View>
        )}

        {/* ── Preview ─────────────────────────── */}
        <View style={st.previewWrap}>
          <PreviewBlock
            intent={intent ?? ''}
            meta={previewMeta}
            label="ready to post"
          />
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={st.cta}>
        <TouchableOpacity
          style={[st.btn, !canPost && st.btnDim]}
          onPress={handlePost}
          activeOpacity={0.85}
          disabled={!canPost}
        >
          {isPosting && <ActivityIndicator size="small" color="#FBFAF5" style={{ marginRight: 8 }} />}
          <Text style={st.btnText}>{isPosting ? 'posting…' : 'post session'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const ACCENT = '#c0502b';

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },

  // Top bar
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8,
  },
  back: { fontSize: 20, color: '#2C2C2A', width: 22 },
  step: { fontSize: 11, color: '#5F5E5A' },
  spacer: { width: 22 },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 24 },

  // Hero
  head: {
    fontFamily: 'PlayfairDisplay_400Regular', fontSize: 20, lineHeight: 24,
    color: '#1A1916', letterSpacing: -0.4,
  },
  headItalic: { fontFamily: 'PlayfairDisplay_400Regular_Italic', color: ACCENT },
  sub: { fontSize: 14, color: '#5F5E5A', lineHeight: 20, marginTop: 6, marginBottom: 6 },

  // Section label
  sectionLabel: {
    fontSize: 12, color: '#888780', textTransform: 'uppercase',
    letterSpacing: 1.2, marginTop: 18, marginBottom: 8, fontWeight: '500',
  },

  // ── Day picker ──────────────────────────────
  dayRow: { flexDirection: 'row', gap: 8 },
  dayCard: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderRadius: 14, backgroundColor: '#FFFFFF',
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)',
  },
  dayCardOn: { backgroundColor: '#2C2C2A', borderColor: '#2C2C2A' },
  dayCardLabel: { fontSize: 14, fontWeight: '600', color: '#1A1916' },
  dayCardLabelOn: { color: '#FBFAF5' },
  dayCardSub: { fontSize: 11, color: '#888780', marginTop: 3 },
  dayCardSubOn: { color: 'rgba(251,250,245,0.55)' },

  // ── Time picker ─────────────────────────────
  timeCard: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
  },
  timeRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 16,
  },
  timeValue: { fontSize: 16, color: '#1A1916', fontWeight: '600' },
  timeHint: { fontSize: 11, color: '#888780' },
  timePickerIOS: {
    alignItems: 'center', paddingVertical: 4,
  },
  picker: { height: 120 },
  warnRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 10,
    borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.06)',
    backgroundColor: '#FEF3EF',
  },
  warnDot: {
    width: 5, height: 5, borderRadius: 2.5, backgroundColor: ACCENT,
  },
  warnText: { fontSize: 12, color: ACCENT, fontWeight: '500' },

  // ── Spots stepper ───────────────────────────
  spotsCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)',
    paddingVertical: 10, paddingHorizontal: 12,
  },
  spotsBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#F1EFE8', alignItems: 'center', justifyContent: 'center',
  },
  spotsBtnDim: { opacity: 0.35 },
  spotsBtnText: { fontSize: 20, color: '#2C2C2A', fontWeight: '400', lineHeight: 22 },
  spotsCenter: { flex: 1, alignItems: 'center' },
  spotsInput: {
    fontSize: 22, fontWeight: '700', color: '#1A1916',
    textAlign: 'center', minWidth: 40, paddingVertical: 0,
  },
  spotsSubtext: { fontSize: 11, color: '#888780', marginTop: 1 },

  // ── Preview ─────────────────────────────────
  previewWrap: { marginTop: 20 },

  // ── CTA ─────────────────────────────────────
  cta: {
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14,
    borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.06)',
    backgroundColor: '#FBFAF5',
  },
  btn: {
    backgroundColor: '#2C2C2A', borderRadius: 13, paddingVertical: 14,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  btnDim: { opacity: 0.35 },
  btnText: { color: '#FBFAF5', fontSize: 15, fontWeight: '500' },
});
