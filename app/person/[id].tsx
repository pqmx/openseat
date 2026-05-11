import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import AvatarCircle from '../../components/AvatarCircle';
import PillTag from '../../components/PillTag';
import type { AvatarColor } from '../../constants/data';

// TODO: REMOVE — dummy profiles for screenshots
const DUMMY_PROFILES: Record<string, {
  name: string;
  initials: string;
  color: AvatarColor;
  year: string;
  major: string;
  vibe: string;
  interests: string[];
  music: string[];
  funFact: string;
  favoriteFood: string;
  hometown: string;
  orgs: string[];
}> = {
  'jordan-lee': {
    name: 'Jordan Lee',
    initials: 'JL',
    color: 'teal',
    year: 'Senior',
    major: 'Economics',
    vibe: 'always down for a spontaneous food run',
    interests: ['foodie', 'hiking', 'basketball', 'travel'],
    music: ['r&b', 'hip-hop', 'jazz'],
    funFact: 'I have eaten at every ramen spot in LA county.',
    favoriteFood: 'Tonkotsu Ramen',
    hometown: 'San Jose, CA',
    orgs: ['Econ Society', 'Intramural Basketball'],
  },
  'maya-kim': {
    name: 'Maya Kim',
    initials: 'MK',
    color: 'coral',
    year: 'Junior',
    major: 'Design',
    vibe: 'creative soul looking for lunch buddies',
    interests: ['photography', 'coffee', 'thrifting', 'film'],
    music: ['indie', 'k-pop', 'lo-fi'],
    funFact: 'I designed the poster for Spring Sing last year.',
    favoriteFood: 'Korean BBQ',
    hometown: 'Seattle, WA',
    orgs: ['Design at UCLA', 'Photo Club'],
  },
  'alex-park': {
    name: 'Alex Park',
    initials: 'AP',
    color: 'purple',
    year: 'Sophomore',
    major: 'Computer Science',
    vibe: 'needs caffeine to function',
    interests: ['gaming', 'music production', 'coding', 'anime'],
    music: ['electronic', 'lo-fi', 'j-pop'],
    funFact: 'Built a Discord bot with 10k users.',
    favoriteFood: 'Pho',
    hometown: 'Irvine, CA',
    orgs: ['ACM at UCLA', 'Game Dev Club'],
  },
  'sofia-rodriguez': {
    name: 'Sofia Rodriguez',
    initials: 'SR',
    color: 'amber',
    year: 'Senior',
    major: 'Political Science',
    vibe: 'organizer who brings the energy',
    interests: ['debate', 'travel', 'running', 'podcasts'],
    music: ['latin pop', 'reggaeton', 'indie rock'],
    funFact: 'Studied abroad in three different countries.',
    favoriteFood: 'Tacos al Pastor',
    hometown: 'San Diego, CA',
    orgs: ['Model UN', 'Bruin Democrats'],
  },
  'david-wang': {
    name: 'David Wang',
    initials: 'DW',
    color: 'blue',
    year: 'Junior',
    major: 'Biology',
    vibe: 'pre-med but still knows how to have fun',
    interests: ['volleyball', 'cooking', 'board games', 'hiking'],
    music: ['pop', 'classic rock', 'indie'],
    funFact: 'I make a mean homemade pasta from scratch.',
    favoriteFood: 'Sushi',
    hometown: 'Portland, OR',
    orgs: ['Pre-Med Society', 'Club Volleyball'],
  },
  'nina-patel': {
    name: 'Nina Patel',
    initials: 'NP',
    color: 'green',
    year: 'Freshman',
    major: 'Psychology',
    vibe: 'new on campus, excited to meet everyone',
    interests: ['yoga', 'art', 'journaling', 'baking'],
    music: ['indie folk', 'soft pop', 'classical'],
    funFact: 'I can solve a Rubik\'s cube in under a minute.',
    favoriteFood: 'Butter Chicken',
    hometown: 'Chicago, IL',
    orgs: ['Psych Club'],
  },
  'chris-johnson': {
    name: 'Chris Johnson',
    initials: 'CJ',
    color: 'pink',
    year: 'Junior',
    major: 'Film',
    vibe: 'will recommend you a movie for any mood',
    interests: ['cinema', 'skateboarding', 'vinyl records', 'writing'],
    music: ['alt rock', 'shoegaze', 'hip-hop'],
    funFact: 'My short film screened at a student festival in NYC.',
    favoriteFood: 'Margherita Pizza',
    hometown: 'Austin, TX',
    orgs: ['Film Society', 'Skate Club'],
  },
};

export default function PersonProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = DUMMY_PROFILES[id ?? ''];

  if (!person) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.back}>&#8592;</Text>
        </TouchableOpacity>
        <Text style={styles.label}>profile</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AvatarCircle initials={person.initials} color={person.color} size="xl" />
          <Text style={styles.name}>{person.name}</Text>
          <Text style={styles.meta}>
            {person.year}{person.major ? ` \u00B7 ${person.major}` : ''}
          </Text>
          {person.vibe ? (
            <View style={styles.vibePill}>
              <View style={styles.vibeDot} />
              <Text style={styles.vibeText}>{person.vibe}</Text>
            </View>
          ) : null}
        </View>

        {person.interests.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>interests</Text>
            <View style={styles.tagRow}>
              {person.interests.map((tag) => <PillTag key={tag} label={tag} variant="interest" />)}
            </View>
          </>
        )}

        {person.music.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>music</Text>
            <View style={styles.tagRow}>
              {person.music.map((m) => <PillTag key={m} label={m} variant="music" />)}
            </View>
          </>
        )}

        {person.funFact ? (
          <>
            <Text style={styles.sectionLabel}>fun fact</Text>
            <View style={styles.factQuote}>
              <Text style={styles.factText}>{person.funFact}</Text>
            </View>
          </>
        ) : null}

        <View style={styles.divider} />

        {person.favoriteFood ? (
          <>
            <Text style={styles.sectionLabel}>favorite food</Text>
            <Text style={styles.rowText}>{person.favoriteFood}</Text>
          </>
        ) : null}

        {person.hometown ? (
          <>
            <Text style={styles.sectionLabel}>hometown</Text>
            <Text style={styles.rowText}>{person.hometown}</Text>
          </>
        ) : null}

        {person.orgs.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>orgs</Text>
            <View style={styles.tagRow}>
              {person.orgs.map((org) => <PillTag key={org} label={org} variant="interest" />)}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 },
  back: { fontSize: 20, color: '#1A1916', width: 22 },
  label: { fontSize: 11, color: '#5F5E5A' },
  body: { flex: 1 },
  bodyContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 14 },
  name: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 21, color: '#1A1916', letterSpacing: -0.2, marginTop: 8 },
  meta: { fontSize: 14, color: '#5F5E5A', marginTop: 2 },
  vibePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 4, borderRadius: 20, backgroundColor: '#FDEEE8', marginTop: 8 },
  vibeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#c0502b' },
  vibeText: { fontSize: 10, color: '#7A3318', fontWeight: '500' },
  sectionLabel: { fontSize: 11, color: '#888780', textTransform: 'uppercase', letterSpacing: 1.4, marginTop: 14, marginBottom: 8, fontWeight: '500' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  factQuote: { backgroundColor: '#FFFFFF', borderLeftWidth: 2, borderLeftColor: '#c0502b', paddingVertical: 9, paddingHorizontal: 12, borderTopRightRadius: 10, borderBottomRightRadius: 10 },
  factText: { fontFamily: 'PlayfairDisplay_400Regular_Italic', fontSize: 14, color: '#1A1916', lineHeight: 21 },
  divider: { borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.08)', marginTop: 14, marginBottom: 2 },
  rowText: { fontSize: 14, color: '#1A1916' },
});
