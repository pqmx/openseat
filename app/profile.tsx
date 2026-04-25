import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import AvatarCircle from '../components/AvatarCircle';
import PillTag from '../components/PillTag';
import ProfileAnthemAvatar from '../components/ProfileAnthemAvatar';
import { useSessionContext } from '../hooks/use-session-context';

export default function Profile() {
  const { currentUser } = useSessionContext();

  if (!currentUser) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <View style={styles.topCenter}>
          <Text style={styles.label}>profile</Text>
          <Text style={styles.visibilityNote}>what others see</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(tabs)/you')} activeOpacity={0.8}>
          <Text style={styles.edit}>edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          {currentUser.anthem ? (
            <ProfileAnthemAvatar
              anthem={currentUser.anthem}
              initials={currentUser.initials}
              color={currentUser.color}
              imageUrl={currentUser.avatarUrl}
            />
          ) : (
            <AvatarCircle initials={currentUser.initials} color={currentUser.color} size="xl" imageUrl={currentUser.avatarUrl} />
          )}
          <Text style={styles.name}>{currentUser.name}</Text>
          <Text style={styles.meta}>
            {currentUser.year}{currentUser.major ? ` · ${currentUser.major}` : ''}
          </Text>
          {currentUser.vibe ? (
            <View style={styles.vibePill}>
              <View style={styles.vibeDot} />
              <Text style={styles.vibeText}>{currentUser.vibe}</Text>
            </View>
          ) : null}
        </View>

        {/* Interests */}
        {currentUser.interests.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>interests</Text>
            <View style={styles.tagRow}>
              {currentUser.interests.map((tag) => <PillTag key={tag} label={tag} variant="interest" />)}
            </View>
          </>
        )}

        {/* Music */}
        {currentUser.music.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>music</Text>
            <View style={styles.tagRow}>
              {currentUser.music.map((m) => <PillTag key={m} label={m} variant="music" />)}
            </View>
          </>
        )}

        {/* Fun fact */}
        {currentUser.funFact ? (
          <>
            <Text style={styles.sectionLabel}>fun fact</Text>
            <View style={styles.factQuote}>
              <Text style={styles.factText}>{currentUser.funFact}</Text>
            </View>
          </>
        ) : null}

        <View style={styles.divider} />

        {currentUser.favoriteFood ? (
          <><Text style={styles.sectionLabel}>favorite food</Text><Text style={styles.rowText}>{currentUser.favoriteFood}</Text></>
        ) : null}

        {currentUser.hometown ? (
          <><Text style={styles.sectionLabel}>hometown</Text><Text style={styles.rowText}>{currentUser.hometown}</Text></>
        ) : null}

        {currentUser.orgs.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>orgs</Text>
            <View style={styles.tagRow}>
              {currentUser.orgs.map((org) => <PillTag key={org} label={org} variant="interest" />)}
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
  topCenter: { alignItems: 'center', gap: 1 },
  label: { fontSize: 11, color: '#5F5E5A' },
  visibilityNote: { fontSize: 10, color: '#1D9E75', fontWeight: '500', letterSpacing: 0.4 },
  edit: { fontSize: 13, color: '#185FA5', fontWeight: '500' },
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
