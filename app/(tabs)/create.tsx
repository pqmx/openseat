import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import PreviewBlock from '../../components/PreviewBlock';

export default function Create() {
  const [oneLiner, setOneLiner] = useState('');

  const canContinue = oneLiner.trim().length > 0;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.step}>1 of 2</Text>
        <View style={s.spacer} />
      </View>

      <ScrollView
        style={s.body}
        contentContainerStyle={s.bodyContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.head}>
          {"what's the\n"}
          <Text style={s.headItalic}>occasion?</Text>
        </Text>
        <Text style={s.sub}>
          describe the vibe in one line — it helps others decide if it's for them.
        </Text>

        <Text style={s.label}>your one-liner</Text>
        <TextInput
          style={s.input}
          value={oneLiner}
          onChangeText={setOneLiner}
          placeholder="e.g. Econ majors grinding through midterm practice problems"
          placeholderTextColor="#ADABA4"
          multiline
          maxLength={120}
        />

        {canContinue && (
          <PreviewBlock
            intent={oneLiner}
            meta="somewhere cool · today · 4 spots"
            label="preview"
          />
        )}
      </ScrollView>

      <View style={s.cta}>
        <TouchableOpacity
          style={[s.btn, !canContinue && s.btnDim]}
          onPress={() =>
            router.push({
              pathname: '/create-details',
              params: { intent: oneLiner.trim() },
            })
          }
          activeOpacity={0.85}
          disabled={!canContinue}
        >
          <Text style={s.btnText}>next</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const ACCENT = '#c0502b';

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8,
  },
  back: { fontSize: 20, color: '#2C2C2A', width: 22 },
  step: { fontSize: 11, color: '#5F5E5A' },
  spacer: { width: 22 },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingBottom: 16 },
  head: {
    fontFamily: 'PlayfairDisplay_400Regular', fontSize: 20, lineHeight: 24,
    color: '#1A1916', letterSpacing: -0.4,
  },
  headItalic: { fontFamily: 'PlayfairDisplay_400Regular_Italic', color: ACCENT },
  sub: { fontSize: 14, color: '#5F5E5A', lineHeight: 20, marginTop: 6, marginBottom: 14 },
  label: {
    fontSize: 12, color: '#888780', textTransform: 'uppercase',
    letterSpacing: 1.2, marginBottom: 8, fontWeight: '500',
  },
  input: {
    width: '100%', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.14)',
    backgroundColor: '#FFFFFF', paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 10, fontSize: 14, color: '#1A1916', minHeight: 48, lineHeight: 20,
  },
  cta: {
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14,
    borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.06)', backgroundColor: '#FBFAF5',
  },
  btn: {
    backgroundColor: '#2C2C2A', borderRadius: 13, paddingVertical: 13, alignItems: 'center',
  },
  btnDim: { opacity: 0.35 },
  btnText: { color: '#FBFAF5', fontSize: 15, fontWeight: '500' },
});
