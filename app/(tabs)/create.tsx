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

const PRESETS = [
  { id: 'study', icon: 's', label: 'study session for a shared class', meta: 'study · econ' },
  { id: 'major', icon: 'm', label: 'same-major lunch', meta: 'same major · cs' },
  { id: 'community', icon: 'c', label: 'community lunch (transfers, international)', meta: 'community · transfers' },
  { id: 'new', icon: 'n', label: 'trying something new on the menu', meta: 'try new food' },
  { id: 'alone', icon: 'h', label: "just don't want to eat alone", meta: 'just eating' },
  { id: 'other', icon: '+', label: 'something else — write your own', meta: 'other' },
];

export default function Create() {
  const [selected, setSelected] = useState('study');
  const [oneLiner, setOneLiner] = useState(
    'Econ majors grinding through midterm practice problems.'
  );

  const selectedPreset = PRESETS.find((p) => p.id === selected);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.step}>1 of 2</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.head}>
          {"what's the\n"}
          <Text style={styles.headItalic}>occasion?</Text>
        </Text>
        <Text style={styles.sub}>
          pick a reason — it helps others decide if it's for them.
        </Text>

        <Text style={styles.label}>pick a vibe</Text>
        {PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            style={[styles.preset, selected === preset.id && styles.presetOn]}
            onPress={() => setSelected(preset.id)}
            activeOpacity={0.8}
          >
            <View style={[styles.presetIcon, selected === preset.id && styles.presetIconOn]}>
              <Text
                style={[
                  styles.presetIconText,
                  selected === preset.id && styles.presetIconTextOn,
                ]}
              >
                {preset.icon}
              </Text>
            </View>
            <Text
              style={[
                styles.presetLabel,
                selected === preset.id && styles.presetLabelOn,
              ]}
            >
              {preset.label}
            </Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>add a one-liner</Text>
        <TextInput
          style={styles.input}
          value={oneLiner}
          onChangeText={setOneLiner}
          placeholder="describe the vibe in one line..."
          placeholderTextColor="#888780"
          multiline
        />

        <PreviewBlock
          intent={oneLiner}
          meta={selectedPreset?.meta ?? ''}
          label="preview"
        />
      </ScrollView>

      <View style={styles.cta}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() =>
            router.push({
              pathname: '/create-details',
              params: { intent: oneLiner, meta: selectedPreset?.meta ?? '' },
            })
          }
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>next</Text>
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
    fontSize: 14,
    color: '#5F5E5A',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 14,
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
  preset: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
    backgroundColor: '#FFFFFF',
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  presetOn: {
    backgroundColor: '#2C2C2A',
    borderColor: '#2C2C2A',
  },
  presetIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#F1EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  presetIconOn: {
    backgroundColor: '#444441',
  },
  presetIconText: {
    fontSize: 9,
    fontWeight: '500',
    color: '#c0502b',
  },
  presetIconTextOn: {
    color: '#FBFAF5',
  },
  presetLabel: {
    fontSize: 14,
    color: '#1A1916',
    flex: 1,
  },
  presetLabelOn: {
    color: '#FBFAF5',
  },
  input: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.14)',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    fontSize: 14,
    color: '#1A1916',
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
  },
  btnText: {
    color: '#FBFAF5',
    fontSize: 15,
    fontWeight: '500',
  },
});
