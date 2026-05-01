export type AvatarColor = 'blue' | 'pink' | 'teal' | 'coral' | 'purple' | 'amber' | 'green';

export interface Anthem {
  trackId: string;
  name: string;
  artist: string;
  albumArtUrl: string;
  previewUrl: string;
  durationMs: number;
  spotifyUrl: string;
}

export interface AvatarData {
  initials: string;
  color: AvatarColor;
}

export interface Attendee {
  initials: string;
  color: AvatarColor;
  name: string;
  year: string;
  major: string;
  interests: string[];
}

export interface Session {
  id: string;
  tag: string;
  intent: string;
  location: string;
  locationAddress: string;
  latitude: number;
  longitude: number;
  time: string;
  spotsTotal: number;
  spotsTaken: number;
  avatars: AvatarData[];
  host: string;
  hostInitials: string;
  hostColor: AvatarColor;
  attendees: Attendee[];
}

