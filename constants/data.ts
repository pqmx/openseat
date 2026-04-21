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
  time: string;
  duration: string;
  spotsTotal: number;
  spotsTaken: number;
  avatars: AvatarData[];
  host: string;
  hostInitials: string;
  hostColor: AvatarColor;
  attendees: Attendee[];
}

export const SESSIONS: Session[] = [
  {
    id: '1',
    tag: 'study · econ',
    intent: 'Econ majors grinding midterm practice problems.',
    location: 'Bruin Plate',
    time: '12:00 PM',
    duration: '45 min',
    spotsTotal: 4,
    spotsTaken: 2,
    avatars: [
      { initials: 'MK', color: 'blue' },
      { initials: 'JL', color: 'pink' },
    ],
    host: 'Maya K.',
    hostInitials: 'MK',
    hostColor: 'blue',
    attendees: [
      {
        initials: 'MK',
        color: 'blue',
        name: 'Maya K.',
        year: '3rd',
        major: 'Cognitive Science',
        interests: ['Film', 'Hiking', 'Thrifting'],
      },
      {
        initials: 'JL',
        color: 'pink',
        name: 'James L.',
        year: '2nd',
        major: 'Economics',
        interests: ['Gaming', 'Basketball', 'Cooking'],
      },
    ],
  },
  {
    id: '2',
    tag: 'community · transfers',
    intent: 'Transfers meeting transfers — solidarity lunch.',
    location: 'De Neve',
    time: '12:30 PM',
    duration: '45 min',
    spotsTotal: 5,
    spotsTaken: 3,
    avatars: [
      { initials: 'AW', color: 'purple' },
      { initials: 'TN', color: 'amber' },
    ],
    host: 'Alex W.',
    hostInitials: 'AW',
    hostColor: 'purple',
    attendees: [
      {
        initials: 'AW',
        color: 'purple',
        name: 'Alex W.',
        year: '2nd',
        major: 'Political Science',
        interests: ['Reading', 'Tennis', 'Travel'],
      },
      {
        initials: 'TN',
        color: 'amber',
        name: 'Tyler N.',
        year: '3rd',
        major: 'Business Econ',
        interests: ['Music', 'Surfing', 'Photography'],
      },
    ],
  },
  {
    id: '3',
    tag: 'just eating',
    intent: "Don't feel like eating alone today.",
    location: 'Epicuria',
    time: '1:00 PM',
    duration: '60 min',
    spotsTotal: 5,
    spotsTaken: 4,
    avatars: [{ initials: 'PK', color: 'green' }],
    host: 'Priya K.',
    hostInitials: 'PK',
    hostColor: 'green',
    attendees: [
      {
        initials: 'PK',
        color: 'green',
        name: 'Priya K.',
        year: '1st',
        major: 'Undecided',
        interests: ['Dance', 'Cooking', 'Film'],
      },
    ],
  },
  {
    id: '4',
    tag: 'community · international',
    intent: 'International students — swap hometown stories.',
    location: 'Feast',
    time: '12:15 PM',
    duration: '45 min',
    spotsTotal: 4,
    spotsTaken: 2,
    avatars: [
      { initials: 'DH', color: 'coral' },
      { initials: 'RS', color: 'teal' },
    ],
    host: 'Diana H.',
    hostInitials: 'DH',
    hostColor: 'coral',
    attendees: [
      {
        initials: 'DH',
        color: 'coral',
        name: 'Diana H.',
        year: '2nd',
        major: 'Global Studies',
        interests: ['Languages', 'Cooking', 'Art'],
      },
      {
        initials: 'RS',
        color: 'teal',
        name: 'Raj S.',
        year: '3rd',
        major: 'Engineering',
        interests: ['Cricket', 'Music', 'Hiking'],
      },
    ],
  },
  {
    id: '5',
    tag: 'try new food',
    intent: 'Trying the new pasta station. Anyone down?',
    location: 'Bruin Plate',
    time: '1:15 PM',
    duration: '30 min',
    spotsTotal: 4,
    spotsTaken: 3,
    avatars: [{ initials: 'LW', color: 'amber' }],
    host: 'Lily W.',
    hostInitials: 'LW',
    hostColor: 'amber',
    attendees: [
      {
        initials: 'LW',
        color: 'amber',
        name: 'Lily W.',
        year: '4th',
        major: 'Art History',
        interests: ['Painting', 'Food', 'Travel'],
      },
    ],
  },
  {
    id: '6',
    tag: 'same major · cs',
    intent: 'CS majors — debug your life over lunch.',
    location: 'De Neve',
    time: '12:45 PM',
    duration: '45 min',
    spotsTotal: 3,
    spotsTaken: 1,
    avatars: [
      { initials: 'JH', color: 'blue' },
      { initials: 'EM', color: 'teal' },
    ],
    host: 'Jake H.',
    hostInitials: 'JH',
    hostColor: 'blue',
    attendees: [
      {
        initials: 'JH',
        color: 'blue',
        name: 'Jake H.',
        year: '3rd',
        major: 'Computer Science',
        interests: ['Gaming', 'Robotics', 'Hiking'],
      },
      {
        initials: 'EM',
        color: 'teal',
        name: 'Emma M.',
        year: '2nd',
        major: 'Computer Science',
        interests: ['Music', 'Running', 'Design'],
      },
    ],
  },
];

export const USER = {
  name: 'Maya K.',
  fullName: 'Maya Kim',
  initials: 'MK',
  color: 'blue' as AvatarColor,
  year: '3rd',
  major: 'Cognitive Science',
  interests: ['Film', 'Hiking', 'Thrifting', 'Photography'],
  music: ['Mitski', 'Frank Ocean', 'Clairo'],
  vibe: 'still building my circle',
  funFact: 'Ate ramen for 9 days straight during finals and would absolutely do it again.',
  favoriteFood: 'Korean BBQ, ramen, anything spicy',
  hometown: 'San Jose, CA',
  orgs: ['Film Club', 'Asian Student Union'],
};

export const JOINED_IDS = ['1', '4'];
