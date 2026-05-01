import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Feather } from '@expo/vector-icons';
import ProfileAnthemAvatar from '../../components/ProfileAnthemAvatar';
import AnthemCard from '../../components/AnthemCard';
import AnthemLinkModal from '../../components/AnthemLinkModal';
import { useSessionContext } from '../../hooks/use-session-context';
import { useAuthContext } from '../../hooks/use-auth-context';
import { supabase } from '../../lib/supabase';
import type { Anthem } from '../../constants/data';

const VIBES = [
  { id: 'social butterfly', label: 'social butterfly', color: '#c0502b' },
  { id: 'small circle',     label: 'small circle',     color: '#1D9E75' },
  { id: 'still building',   label: 'still building',   color: '#c0502b' },
  { id: 'focused on school',label: 'focused on school',color: '#888780' },
];
const MAX_INTERESTS = 5;

function capitalizeName(n: string) {
  return n.replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function You() {
  const { currentUser, updateMyProfile, updateAvatar, refreshSessions } = useSessionContext();
  const { signOut } = useAuthContext();
  const [year, setYear] = useState('');
  const [major, setMajor] = useState('');
  const [funFact, setFunFact] = useState('');
  const [food, setFood] = useState('');
  const [hometown, setHometown] = useState('');
  const [vibe, setVibe] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [addingInterest, setAddingInterest] = useState(false);
  const [newInterest, setNewInterest] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [anthem, setAnthem] = useState<Anthem | undefined>(undefined);
  const [preferredMaps, setPreferredMaps] = useState<'apple' | 'google'>('apple');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setYear(currentUser.year);
    setMajor(currentUser.major);
    setFunFact(currentUser.funFact);
    setFood(currentUser.favoriteFood);
    setHometown(currentUser.hometown);
    setVibe(currentUser.vibe);
    setInterests(currentUser.interests);
    setAnthem(currentUser.anthem);
    setPreferredMaps(currentUser.preferredMaps === 'google' ? 'google' : 'apple');
  }, [currentUser?.id]);

  // Request media library permission on mount (don't block picker launch)
  useEffect(() => {
    ImagePicker.requestMediaLibraryPermissionsAsync();
  }, []);

  // Stop music when leaving the page
  useEffect(() => {
    return () => {
      setSearchOpen(false);
    };
  }, []);

  function removeInterest(idx: number) { setInterests((p) => p.filter((_, i) => i !== idx)); }
  function confirmAddInterest() {
    const t = newInterest.trim();
    if (t && interests.length < MAX_INTERESTS) setInterests((p) => [...p, t]);
    setNewInterest(''); setAddingInterest(false);
  }

  async function handlePickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'] as ImagePicker.MediaType[],
      allowsEditing: true, aspect: [1, 1], quality: 0.5,
    });
    if (result.canceled) return;

    setIsUploadingPhoto(true);
    try {
      // Resize to 512×512 and compress — keeps upload small & fast
      const manipulated = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 512, height: 512 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
      );
      await updateAvatar(manipulated.uri);
    } catch { Alert.alert('Error', 'Could not upload photo. Try again.'); }
    finally { setIsUploadingPhoto(false); }
  }

  async function handleSave() {
    setSearchOpen(false);
    setIsSaving(true);
    try {
      await updateMyProfile({
        year, major, interests, vibe, music: [],
        funFact, favoriteFood: food, hometown,
        orgs: currentUser?.orgs ?? [],
        spotifyUrl: anthem?.spotifyUrl ?? '',
        anthem,
        preferredMaps,
      });
      router.back();
    } catch { Alert.alert('Error', 'Could not save profile. Try again.'); }
    finally { setIsSaving(false); }
  }

  function handleAnthemSelect(track: Anthem) {
    setAnthem(track);
    if (currentUser?.id) {
      supabase.from('profiles').update({ anthem: track }).eq('id', currentUser.id)
        .then(({ error }) => {
          if (error && __DEV__) console.warn('anthem persist failed:', error);
          else void refreshSessions();
        });
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => { setSearchOpen(false); router.back(); }} activeOpacity={0.8}><Text style={s.back}>‹</Text></TouchableOpacity>
        <Text style={s.topLabel}>your profile</Text>
        <TouchableOpacity onPress={handleSave} activeOpacity={0.8} disabled={isSaving}>
          <Text style={[s.save, isSaving && s.saveDim]}>{isSaving ? 'saving…' : 'save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body} contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Avatar hero */}
        <View style={s.heroSection}>
          {currentUser && (
            <ProfileAnthemAvatar
              anthem={anthem}
              initials={currentUser.initials}
              color={currentUser.color}
              imageUrl={currentUser.avatarUrl}
            />
          )}
          <TouchableOpacity onPress={handlePickPhoto} activeOpacity={0.75} disabled={isUploadingPhoto} style={s.changePhotoBtn}>
            {isUploadingPhoto
              ? <ActivityIndicator size="small" color="#c0502b" />
              : (
                <View style={s.changePhotoRow}>
                  <Feather name="camera" size={11} color="#888780" />
                  <Text style={s.changePhotoText}>change photo</Text>
                </View>
              )}
          </TouchableOpacity>
          <Text style={s.displayName}>{currentUser ? capitalizeName(currentUser.name) : ''}</Text>
          <TouchableOpacity onPress={() => Alert.alert('Sign out', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: signOut }])} activeOpacity={0.8}>
            <Text style={s.signOut}>sign out</Text>
          </TouchableOpacity>
        </View>

        {/* Basics */}
        <Text style={s.label}>basics</Text>
        <View style={s.row}>
          <View style={[s.box, { flex: 1 }]}><TextInput style={s.input} value={year} onChangeText={setYear} placeholder="year" placeholderTextColor="#ADABA4" /></View>
          <View style={[s.box, { flex: 2 }]}><TextInput style={s.input} value={major} onChangeText={setMajor} placeholder="major" placeholderTextColor="#ADABA4" /></View>
        </View>

        {/* Interests */}
        <Text style={s.label}>interests (pick 3–5)</Text>
        <View style={s.tagRow}>
          {interests.map((tag, i) => (
            <TouchableOpacity key={i} style={s.chip} onPress={() => removeInterest(i)} activeOpacity={0.8}>
              <Text style={s.chipText}>{tag} <Text style={s.chipX}>×</Text></Text>
            </TouchableOpacity>
          ))}
          {addingInterest ? (
            <View style={s.addRow}>
              <TextInput style={s.addInput} value={newInterest} onChangeText={setNewInterest} placeholder="add…" placeholderTextColor="#ADABA4" autoFocus onSubmitEditing={confirmAddInterest} returnKeyType="done" maxLength={24} />
              <TouchableOpacity style={s.addConfirm} onPress={confirmAddInterest} activeOpacity={0.8}><Text style={s.addConfirmText}>✓</Text></TouchableOpacity>
            </View>
          ) : interests.length < MAX_INTERESTS ? (
            <TouchableOpacity style={s.addDash} onPress={() => setAddingInterest(true)} activeOpacity={0.8}><Text style={s.addDashText}>+ add</Text></TouchableOpacity>
          ) : null}
        </View>

        {/* Anthem */}
        <Text style={s.label}>anthem</Text>
        <AnthemCard
          anthem={anthem}
          editable
          onChangeSong={() => setSearchOpen(true)}
        />

        {/* Vibe */}
        <Text style={s.label}>your vibe</Text>
        <View style={s.vibeGrid}>
          {VIBES.map((v) => (
            <TouchableOpacity key={v.id} style={[s.vibeOpt, vibe === v.id && s.vibeOptOn]} onPress={() => setVibe(v.id)} activeOpacity={0.8}>
              <View style={[s.vibeDot, { backgroundColor: v.color }]} />
              <Text style={[s.vibeLabel, vibe === v.id && s.vibeLabelOn]}>{v.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Fun fact */}
        <Text style={s.label}>fun fact</Text>
        <View style={s.box}><TextInput style={[s.input, { minHeight: 64, lineHeight: 22 }]} value={funFact} onChangeText={setFunFact} placeholder="one line that's memorable" placeholderTextColor="#ADABA4" multiline textAlignVertical="top" /></View>

        {/* Food */}
        <Text style={s.label}>favorite food</Text>
        <View style={s.box}><TextInput style={s.input} value={food} onChangeText={setFood} placeholder="what do you love to eat?" placeholderTextColor="#ADABA4" /></View>

        {/* Hometown */}
        <Text style={s.label}>hometown</Text>
        <View style={s.box}><TextInput style={s.input} value={hometown} onChangeText={setHometown} placeholder="where are you from?" placeholderTextColor="#ADABA4" /></View>

        {/* Preferred maps */}
        <Text style={s.label}>preferred maps</Text>
        <View style={s.mapsRow}>
          {([['apple', 'apple maps'], ['google', 'google maps']] as const).map(([id, label]) => (
            <TouchableOpacity
              key={id}
              style={[s.mapsOpt, preferredMaps === id && s.mapsOptOn]}
              onPress={() => setPreferredMaps(id)}
              activeOpacity={0.8}
            >
              <Text style={[s.mapsLabel, preferredMaps === id && s.mapsLabelOn]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>

      <AnthemLinkModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSave={handleAnthemSelect}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F4EF' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 10, paddingBottom: 10 },
  back: { fontSize: 26, color: '#1A1916', width: 20, lineHeight: 30 },
  topLabel: { fontSize: 16, color: '#1A1916', fontWeight: '600' },
  save: { fontSize: 15, color: '#185FA5', fontWeight: '500' },
  saveDim: { opacity: 0.4 },
  body: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 48 },

  heroSection: { alignItems: 'center', gap: 8, marginBottom: 18 },
  changePhotoBtn: { marginTop: 2 },
  changePhotoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  changePhotoText: { fontSize: 12, color: '#888780' },
  displayName: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 20, color: '#1A1916', letterSpacing: -0.2 },
  signOut: { fontSize: 12, color: '#C0392B', marginTop: 2 },

  label: { fontSize: 11, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '600', marginBottom: 8, marginTop: 8 },
  box: { backgroundColor: '#FFFFFF', borderRadius: 10, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.09)', paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8 },
  input: { fontSize: 15, color: '#1A1916' },
  row: { flexDirection: 'row', gap: 8 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 8 },
  chip: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)', paddingHorizontal: 13, paddingVertical: 7 },
  chipText: { fontSize: 14, color: '#2C2C2A' },
  chipX: { color: '#888780' },
  addDash: { borderRadius: 20, borderWidth: 0.8, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,0.20)', paddingHorizontal: 13, paddingVertical: 7 },
  addDashText: { fontSize: 14, color: '#5F5E5A' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFCF5', borderRadius: 20, borderWidth: 0.5, borderColor: '#c0502b', paddingLeft: 13, paddingRight: 5, paddingVertical: 5 },
  addInput: { fontSize: 14, color: '#1A1916', minWidth: 90, maxWidth: 150, paddingVertical: 0 },
  addConfirm: { backgroundColor: '#c0502b', borderRadius: 14, width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  addConfirmText: { color: '#FFF', fontSize: 13, fontWeight: '600' },

  mapsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  mapsOpt: { flex: 1, alignItems: 'center', backgroundColor: '#FFF', borderRadius: 10, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.09)', paddingVertical: 13 },
  mapsOptOn: { backgroundColor: '#E8F4EE', borderColor: '#1D9E75' },
  mapsLabel: { fontSize: 13, color: '#444441', fontWeight: '500' },
  mapsLabelOn: { color: '#1A1916' },

  vibeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  vibeOpt: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '47.5%', backgroundColor: '#FFF', borderRadius: 10, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.09)', paddingHorizontal: 14, paddingVertical: 13 },
  vibeOptOn: { backgroundColor: '#E8F4EE', borderColor: '#1D9E75' },
  vibeDot: { width: 8, height: 8, borderRadius: 4 },
  vibeLabel: { fontSize: 13, color: '#444441', fontWeight: '500', flex: 1 },
  vibeLabelOn: { color: '#1A1916' },
});
