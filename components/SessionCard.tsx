import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import AvatarCircle from './AvatarCircle';
import type { Session } from '../constants/data';

interface Props {
  session: Session;
}

function SessionCard({ session }: Props) {
  const spotsLeft = session.spotsTotal - session.spotsTaken;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/session/${session.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.top}>
        <Text style={styles.tag}>{session.tag}</Text>
        <Text style={styles.spots}>
          <Text style={styles.spotsNum}>{spotsLeft}</Text>
          {` of ${session.spotsTotal} spots`}
        </Text>
      </View>
      <Text style={styles.intent}>{session.intent}</Text>
      <View style={styles.foot}>
        <View style={styles.meta}>
          <Text style={styles.metaB}>{session.location}</Text>
          <View style={styles.dot} />
          <Text style={styles.metaT}>{session.time}</Text>
          <View style={styles.dot} />
          <Text style={styles.metaT}>{session.duration}</Text>
        </View>
        <View style={styles.avatars}>
          {session.avatars.map((av, i) => (
            <AvatarCircle
              key={i}
              initials={av.initials}
              color={av.color}
              size="sm"
              style={i > 0 ? styles.avatarOverlap : undefined}
            />
          ))}
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.08)',
    borderRadius: 12,
    padding: 11,
    paddingHorizontal: 13,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  tag: {
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#c0502b',
    fontWeight: '500',
  },
  spots: {
    fontSize: 10,
    color: '#5F5E5A',
  },
  spotsNum: {
    color: '#2C2C2A',
    fontWeight: '500',
  },
  intent: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 13,
    lineHeight: 17,
    color: '#2C2C2A',
    letterSpacing: -0.1,
    marginBottom: 8,
  },
  foot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  metaB: {
    fontSize: 10,
    color: '#2C2C2A',
    fontWeight: '500',
  },
  metaT: {
    fontSize: 10,
    color: '#5F5E5A',
  },
  dot: {
    width: 2,
    height: 2,
    backgroundColor: '#B4B2A9',
    borderRadius: 1,
  },
  avatars: {
    flexDirection: 'row',
  },
  avatarOverlap: {
    marginLeft: -5,
  },
  chevron: {
    color: '#B4B2A9',
    fontSize: 13,
    marginLeft: 2,
  },
});

export default React.memo(SessionCard);
