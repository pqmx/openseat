import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSessionContext } from '../hooks/use-session-context';

const YEARS = ['1st', '2nd', '3rd', '4th', '5th'];

export default function Setup() {
  const { updateMyProfile } = useSessionContext();
  const [name, setName] = useState('');
  const [year, setYear] = useState('');
  const [major, setMajor] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const canContinue = name.trim().length > 0;

  async function handleContinue() {
    if (!canContinue || isSaving) return;
    setIsSaving(true);
    try {
      await updateMyProfile({
        name: name.trim(),
        year,
        major: major.trim(),
        interests: [],
        vibe: '',
        music: [],
        funFact: '',
        favoriteFood: '',
        hometown: '',
        orgs: [],
        spotifyUrl: '',
      });
      router.replace('/(tabs)');
    } catch {
      Alert.alert('Error', 'Could not save your profile. Try again.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Branding */}
          <View style={s.brand}>
            <View style={s.brandDot} />
            <Text style={s.brandText}>table · UCLA</Text>
          </View>

          {/* Heading */}
          <View style={s.hero}>
            <Text style={s.title}>
              {"let's get started\nwith your profile."}
            </Text>
            <Text style={s.titleItalic}>tell us a bit about yourself.</Text>
            <Text style={s.sub}>this is how others see you at the table.</Text>
          </View>

          {/* Name */}
          <Text style={s.label}>your name</Text>
          <View style={s.box}>
            <TextInput
              style={s.input}
              value={name}
              onChangeText={setName}
              placeholder="first + last name"
              placeholderTextColor="#ADABA4"
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              autoFocus
            />
          </View>

          {/* Year */}
          <Text style={s.label}>year</Text>
          <View style={s.yearRow}>
            {YEARS.map((y) => (
              <TouchableOpacity
                key={y}
                style={[s.yearChip, year === y && s.yearChipOn]}
                onPress={() => setYear(y)}
                activeOpacity={0.75}
              >
                <Text style={[s.yearText, year === y && s.yearTextOn]}>{y}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Major */}
          <Text style={s.label}>major</Text>
          <View style={s.box}>
            <TextInput
              style={s.input}
              value={major}
              onChangeText={setMajor}
              placeholder="e.g. Cognitive Science"
              placeholderTextColor="#ADABA4"
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
          </View>

          <Text style={s.hint}>you can add more — interests, vibe, anthem — from your profile tab.</Text>
        </ScrollView>

        {/* CTA */}
        <View style={s.footer}>
          <TouchableOpacity
            style={[s.btn, !canContinue && s.btnDim]}
            onPress={handleContinue}
            activeOpacity={0.85}
            disabled={!canContinue || isSaving}
          >
            {isSaving
              ? <ActivityIndicator color="#FBFAF5" />
              : <Text style={s.btnText}>that's me →</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },

  brand: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 8, marginBottom: 32 },
  brandDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#c0502b' },
  brandText: { fontSize: 11, fontWeight: '500', color: '#2C2C2A', letterSpacing: 0.5 },

  content: { paddingHorizontal: 24, paddingBottom: 24 },

  hero: { marginBottom: 32 },
  title: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 34, color: '#1A1916', lineHeight: 40, letterSpacing: -0.6, marginBottom: 6 },
  titleItalic: { fontFamily: 'PlayfairDisplay_400Regular_Italic', fontSize: 22, color: '#c0502b', lineHeight: 28, letterSpacing: -0.3, marginBottom: 10 },
  sub: { fontSize: 14, color: '#5F5E5A', lineHeight: 20 },

  label: { fontSize: 11, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: '500', marginBottom: 8, marginTop: 4 },

  box: { backgroundColor: '#FFFFFF', borderRadius: 10, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.09)', paddingHorizontal: 14, paddingVertical: 13, marginBottom: 18 },
  input: { fontSize: 15, color: '#1A1916' },

  yearRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  yearChip: { flex: 1, paddingVertical: 11, borderRadius: 10, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)', backgroundColor: '#FFFFFF', alignItems: 'center' },
  yearChipOn: { backgroundColor: '#2C2C2A', borderColor: '#2C2C2A' },
  yearText: { fontSize: 14, color: '#5F5E5A', fontWeight: '500' },
  yearTextOn: { color: '#FBFAF5' },

  hint: { fontSize: 12, color: '#ADABA4', lineHeight: 17, marginTop: 4, textAlign: 'center' },

  footer: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12 },
  btn: { backgroundColor: '#2C2C2A', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  btnDim: { opacity: 0.35 },
  btnText: { color: '#FBFAF5', fontSize: 17, fontWeight: '500', letterSpacing: 0.1 },
});
