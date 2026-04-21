import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import PreviewBlock from '../components/PreviewBlock';
import { useSessionContext } from '../hooks/use-session-context';

const LOCATIONS = [
  { id: 'bruin', name: 'Bruin Plate', sub: 'healthy' },
  { id: 'deneve', name: 'De Neve', sub: 'comfort' },
  { id: 'epicuria', name: 'Epicuria', sub: 'mediterranean' },
  { id: 'feast', name: 'Feast', sub: 'asian' },
];

const TIMES = ['11:30', '12:00', '12:30', '1:00'];
const DURATIONS = ['30 min', '45 min', '1 hour'];
const SPOTS = ['2', '3', '4', '5'];

export default function CreateDetails() {
  const { intent, meta } = useLocalSearchParams<{ intent: string; meta: string }>();

  const { createSession } = useSessionContext();
  const [location, setLocation] = useState('bruin');
  const [time, setTime] = useState('12:00');
  const [duration, setDuration] = useState('45 min');
  const [spots, setSpots] = useState('4');
  const [isPosting, setIsPosting] = useState(false);

  const selectedLocation = LOCATIONS.find((l) => l.id === location);
  const previewMeta = `${selectedLocation?.name ?? 'Bruin Plate'} · ${time} PM · ${spots} spots`;

  async function handlePost() {
    if (isPosting) return;
    setIsPosting(true);
    try {
      const sessionId = await createSession({
        intent: intent ?? '',
        location: selectedLocation?.name ?? 'Bruin Plate',
        time: `${time} PM`,
        duration,
        spotsTotal: parseInt(spots, 10),
        tag: meta ?? '',
      });
      router.replace(`/host/${sessionId}`);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not create session. Try again.');
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.step}>2 of 2</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.head}>
          {'when & '}
          <Text style={styles.headItalic}>where</Text>
        </Text>
        <Text style={styles.sub}>pick your spot and time.</Text>

        <Text style={styles.label}>where</Text>
        <View style={styles.locGrid}>
          {LOCATIONS.map((loc) => (
            <TouchableOpacity
              key={loc.id}
              style={[styles.locOpt, location === loc.id && styles.locOptOn]}
              onPress={() => setLocation(loc.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.locName, location === loc.id && styles.locTextOn]}>
                {loc.name}
              </Text>
              <Text style={[styles.locSub, location === loc.id && styles.locSubOn]}>
                {loc.sub}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>when</Text>
        <View style={styles.pillRow}>
          {TIMES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.pill, time === t && styles.pillOn]}
              onPress={() => setTime(t)}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, time === t && styles.pillTextOn]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>how long</Text>
        <View style={styles.pillRow}>
          {DURATIONS.map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.pill, duration === d && styles.pillOn]}
              onPress={() => setDuration(d)}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, duration === d && styles.pillTextOn]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>spots open</Text>
        <View style={styles.pillRow}>
          {SPOTS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, spots === s && styles.pillOn]}
              onPress={() => setSpots(s)}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, spots === s && styles.pillTextOn]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <PreviewBlock
          intent={intent ?? 'Econ majors grinding through midterm practice problems.'}
          meta={previewMeta}
          label="ready to post"
        />
      </ScrollView>

      <View style={styles.cta}>
        <TouchableOpacity style={[styles.btn, isPosting && { opacity: 0.7 }]} onPress={handlePost} activeOpacity={0.85} disabled={isPosting}>
          {isPosting ? <ActivityIndicator size="small" color="#FBFAF5" style={{ marginRight: 8 }} /> : null}
          <Text style={styles.btnText}>{isPosting ? 'posting…' : 'post session'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FBFAF5',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  back: {
    fontSize: 20,
    color: '#2C2C2A',
    width: 22,
  },
  step: {
    fontSize: 11,
    color: '#5F5E5A',
  },
  spacer: {
    width: 22,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  head: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 20,
    lineHeight: 24,
    color: '#1A1916',
    letterSpacing: -0.4,
  },
  headItalic: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    color: '#c0502b',
  },
  sub: {
    fontSize: 12,
    color: '#5F5E5A',
    lineHeight: 17,
    marginTop: 6,
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: '#888780',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  locGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  locOpt: {
    width: '47.5%',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.14)',
    backgroundColor: '#FFFFFF',
  },
  locOptOn: {
    backgroundColor: '#2C2C2A',
    borderColor: '#2C2C2A',
  },
  locName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1916',
  },
  locSub: {
    fontSize: 12,
    color: '#5F5E5A',
    marginTop: 1,
    opacity: 0.65,
  },
  locTextOn: {
    color: '#FBFAF5',
  },
  locSubOn: {
    color: '#FBFAF5',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.14)',
    backgroundColor: '#FFFFFF',
  },
  pillOn: {
    backgroundColor: '#c0502b',
    borderColor: '#c0502b',
  },
  pillText: {
    fontSize: 13,
    color: '#1A1916',
  },
  pillTextOn: {
    color: '#FFFFFF',
  },
  cta: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(0,0,0,0.06)',
    backgroundColor: '#FBFAF5',
  },
  btn: {
    backgroundColor: '#2C2C2A',
    borderRadius: 13,
    paddingVertical: 13,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  btnText: {
    color: '#FBFAF5',
    fontSize: 15,
    fontWeight: '500',
  },
});
